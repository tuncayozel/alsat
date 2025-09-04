import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import { onCall, onRequest } from 'firebase-functions/v2/https';
import { onDocumentCreated, onDocumentUpdated } from 'firebase-functions/v2/firestore';
import { setGlobalOptions } from 'firebase-functions/v2';
import * as nodemailer from 'nodemailer';
import * as express from 'express';
import * as cors from 'cors';

// Set global options
setGlobalOptions({
  maxInstances: 10,
  region: 'europe-west1',
});

// Initialize Firebase Admin
admin.initializeApp();

const db = admin.firestore();
const messaging = admin.messaging();

// Email transporter setup
const transporter = nodemailer.createTransporter({
  service: 'gmail',
  auth: {
    user: functions.config().email?.user || 'noreply@gunlukisler.com',
    pass: functions.config().email?.password || 'your-app-password'
  }
});

// ==================== BOOKING FUNCTIONS ====================

// Send notification when booking is created
export const onBookingCreated = onDocumentCreated('bookings/{bookingId}', async (event) => {
  const booking = event.data?.data();
  if (!booking) return;

  try {
    // Send notification to provider
    const providerTokens = await getDeviceTokens(booking.providerId);
    if (providerTokens.length > 0) {
      await messaging.sendMulticast({
        tokens: providerTokens,
        notification: {
          title: 'Yeni Rezervasyon! 📅',
          body: `${booking.serviceName} için yeni bir rezervasyon aldınız.`
        },
        data: {
          type: 'booking_created',
          bookingId: event.params.bookingId,
          userId: booking.userId
        }
      });
    }

    // Send email to provider
    await sendBookingEmail(booking, 'provider_new_booking');

    // Send confirmation email to user
    await sendBookingEmail(booking, 'user_booking_confirmation');

    console.log(`Notifications sent for booking: ${event.params.bookingId}`);
  } catch (error) {
    console.error('Error in onBookingCreated:', error);
  }
});

// Send notification when booking status changes
export const onBookingStatusChanged = onDocumentUpdated('bookings/{bookingId}', async (event) => {
  const beforeData = event.data?.before.data();
  const afterData = event.data?.after.data();

  if (!beforeData || !afterData) return;
  if (beforeData.status === afterData.status) return;

  try {
    const booking = afterData;
    const bookingId = event.params.bookingId;

    // Send notification to user
    const userTokens = await getDeviceTokens(booking.userId);
    if (userTokens.length > 0) {
      const notificationContent = getBookingStatusNotification(booking.status);
      
      await messaging.sendMulticast({
        tokens: userTokens,
        notification: {
          title: notificationContent.title,
          body: notificationContent.body.replace('{serviceName}', booking.serviceName)
        },
        data: {
          type: 'booking_status_changed',
          bookingId,
          status: booking.status
        }
      });
    }

    // Send email notification
    await sendBookingEmail(booking, `user_booking_${booking.status}`);

    console.log(`Status change notifications sent for booking: ${bookingId}`);
  } catch (error) {
    console.error('Error in onBookingStatusChanged:', error);
  }
});

// ==================== MESSAGE FUNCTIONS ====================

// Send notification for new messages
export const onMessageCreated = onDocumentCreated('messages/{messageId}', async (event) => {
  const message = event.data?.data();
  if (!message) return;

  try {
    // Get receiver's device tokens
    const receiverTokens = await getDeviceTokens(message.receiverId);
    if (receiverTokens.length > 0) {
      await messaging.sendMulticast({
        tokens: receiverTokens,
        notification: {
          title: `${message.senderName} 💬`,
          body: message.message.length > 100 
            ? message.message.substring(0, 100) + '...' 
            : message.message
        },
        data: {
          type: 'new_message',
          bookingId: message.bookingId,
          senderId: message.senderId
        }
      });
    }

    console.log(`Message notification sent: ${event.params.messageId}`);
  } catch (error) {
    console.error('Error in onMessageCreated:', error);
  }
});

// ==================== USER FUNCTIONS ====================

// Initialize user profile on first signup
export const onUserCreated = onDocumentCreated('users/{userId}', async (event) => {
  const user = event.data?.data();
  if (!user) return;

  try {
    // Send welcome email
    await transporter.sendMail({
      from: '"Günlük İşler" <noreply@gunlukisler.com>',
      to: user.email,
      subject: 'Günlük İşler\'e Hoş Geldiniz! 🎉',
      html: `
        <h2>Hoş Geldiniz ${user.displayName}!</h2>
        <p>Günlük İşler platformuna katıldığınız için teşekkür ederiz.</p>
        <p>Artık ihtiyacınız olan tüm hizmetlere kolayca ulaşabilirsiniz.</p>
        <p>İyi günler dileriz!</p>
        <br>
        <p>Günlük İşler Ekibi</p>
      `
    });

    // Initialize user statistics
    await db.collection('user_stats').doc(event.params.userId).set({
      totalBookings: 0,
      completedBookings: 0,
      totalSpent: 0,
      joinedAt: admin.firestore.FieldValue.serverTimestamp(),
      lastActivity: admin.firestore.FieldValue.serverTimestamp()
    });

    console.log(`Welcome email sent to: ${user.email}`);
  } catch (error) {
    console.error('Error in onUserCreated:', error);
  }
});

// ==================== REVIEW FUNCTIONS ====================

// Update service rating when review is added
export const onReviewCreated = onDocumentCreated('reviews/{reviewId}', async (event) => {
  const review = event.data?.data();
  if (!review) return;

  try {
    // Get all reviews for this service
    const serviceReviews = await db.collection('reviews')
      .where('serviceId', '==', review.serviceId)
      .get();

    // Calculate new average rating
    let totalRating = 0;
    let reviewCount = 0;

    serviceReviews.forEach(doc => {
      const reviewData = doc.data();
      totalRating += reviewData.rating;
      reviewCount++;
    });

    const averageRating = totalRating / reviewCount;

    // Update service with new rating
    await db.collection('services').doc(review.serviceId).update({
      rating: Math.round(averageRating * 10) / 10, // Round to 1 decimal
      reviewCount: reviewCount
    });

    console.log(`Service rating updated: ${review.serviceId}`);
  } catch (error) {
    console.error('Error in onReviewCreated:', error);
  }
});

// ==================== ANALYTICS FUNCTIONS ====================

// Daily analytics aggregation
export const dailyAnalytics = functions.pubsub.schedule('0 2 * * *')
  .timeZone('Europe/Istanbul')
  .onRun(async (context) => {
    try {
      const today = new Date();
      const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
      
      // Get daily statistics
      const bookingsSnapshot = await db.collection('bookings')
        .where('createdAt', '>=', yesterday)
        .where('createdAt', '<', today)
        .get();

      const newUsersSnapshot = await db.collection('users')
        .where('createdAt', '>=', yesterday)
        .where('createdAt', '<', today)
        .get();

      // Calculate revenue
      let dailyRevenue = 0;
      bookingsSnapshot.forEach(doc => {
        const booking = doc.data();
        if (booking.status === 'completed') {
          dailyRevenue += booking.totalAmount || 0;
        }
      });

      // Store analytics
      await db.collection('analytics').doc(yesterday.toISOString().split('T')[0]).set({
        date: yesterday,
        newBookings: bookingsSnapshot.size,
        newUsers: newUsersSnapshot.size,
        revenue: dailyRevenue,
        generatedAt: admin.firestore.FieldValue.serverTimestamp()
      });

      console.log(`Daily analytics processed for: ${yesterday.toISOString().split('T')[0]}`);
    } catch (error) {
      console.error('Error in dailyAnalytics:', error);
    }
  });

// ==================== API ENDPOINTS ====================

const app = express();
app.use(cors({ origin: true }));

// Webhook for payment processing
app.post('/webhook/payment', async (req, res) => {
  try {
    const { bookingId, status, paymentId } = req.body;

    if (status === 'paid') {
      await db.collection('bookings').doc(bookingId).update({
        paymentStatus: 'paid',
        paymentId: paymentId,
        paidAt: admin.firestore.FieldValue.serverTimestamp()
      });
    }

    res.status(200).json({ success: true });
  } catch (error) {
    console.error('Payment webhook error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Search services endpoint
app.get('/api/search', async (req, res) => {
  try {
    const { query, category, location, minPrice, maxPrice } = req.query;
    
    let servicesQuery = db.collection('services').where('active', '==', true);
    
    if (category) {
      servicesQuery = servicesQuery.where('categoryId', '==', category);
    }
    
    const snapshot = await servicesQuery.limit(50).get();
    const services = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    // Client-side filtering for complex queries
    let filteredServices = services;
    
    if (query) {
      filteredServices = filteredServices.filter(service => 
        service.title.toLowerCase().includes(query.toString().toLowerCase()) ||
        service.description.toLowerCase().includes(query.toString().toLowerCase())
      );
    }
    
    if (minPrice) {
      filteredServices = filteredServices.filter(service => 
        service.price >= parseInt(minPrice.toString())
      );
    }
    
    if (maxPrice) {
      filteredServices = filteredServices.filter(service => 
        service.price <= parseInt(maxPrice.toString())
      );
    }

    res.json(filteredServices);
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export const api = onRequest(app);

// ==================== CALLABLE FUNCTIONS ====================

// Send custom notification
export const sendNotification = onCall(async (request) => {
  if (!request.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
  }

  const { userId, title, body, data } = request.data;

  try {
    const tokens = await getDeviceTokens(userId);
    if (tokens.length > 0) {
      await messaging.sendMulticast({
        tokens,
        notification: { title, body },
        data: data || {}
      });
    }

    return { success: true, message: 'Notification sent successfully' };
  } catch (error) {
    console.error('Error sending notification:', error);
    throw new functions.https.HttpsError('internal', 'Failed to send notification');
  }
});

// ==================== HELPER FUNCTIONS ====================

async function getDeviceTokens(userId: string): Promise<string[]> {
  try {
    const userDoc = await db.collection('users').doc(userId).get();
    const userData = userDoc.data();
    return userData?.deviceTokens || [];
  } catch (error) {
    console.error('Error getting device tokens:', error);
    return [];
  }
}

function getBookingStatusNotification(status: string): { title: string; body: string } {
  const notifications = {
    confirmed: {
      title: 'Rezervasyon Onaylandı! ✅',
      body: '{serviceName} rezervasyonunuz onaylandı.'
    },
    in_progress: {
      title: 'Hizmet Başladı! 🚀',
      body: '{serviceName} hizmeti başladı.'
    },
    completed: {
      title: 'Hizmet Tamamlandı! 🎉',
      body: '{serviceName} hizmeti tamamlandı. Değerlendirmenizi bekleriz!'
    },
    cancelled: {
      title: 'Rezervasyon İptal Edildi ❌',
      body: '{serviceName} rezervasyonunuz iptal edildi.'
    }
  };

  return notifications[status as keyof typeof notifications] || {
    title: 'Rezervasyon Güncellendi',
    body: 'Rezervasyon durumunuz güncellendi.'
  };
}

async function sendBookingEmail(booking: any, type: string): Promise<void> {
  // Email template logic would go here
  console.log(`Sending ${type} email for booking:`, booking.id);
}
