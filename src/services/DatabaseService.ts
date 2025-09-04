import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  doc, 
  getDoc, 
  updateDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  limit,
  startAfter,
  QueryDocumentSnapshot,
  DocumentData
} from 'firebase/firestore';
import { db } from '../config/firebase';

export interface User {
  id: string;
  email: string;
  displayName: string;
  photoURL?: string;
  phone?: string;
  address?: string;
  createdAt: any;
  lastLoginAt: any;
  isProvider: boolean;
  isVerified: boolean;
}

export interface Service {
  id: string;
  title: string;
  description: string;
  category: string;
  categoryId: string;
  price: number;
  providerId: string;
  providerName: string;
  providerPhone?: string;
  rating: number;
  reviewCount: number;
  images: string[];
  location: string;
  availability: {
    days: string[];
    startTime: string;
    endTime: string;
  };
  tags: string[];
  featured: boolean;
  active: boolean;
  createdAt: any;
  updatedAt: any;
}

export interface Booking {
  id: string;
  serviceId: string;
  serviceName: string;
  servicePrice: number;
  userId: string;
  userName: string;
  userPhone: string;
  providerId: string;
  providerName: string;
  providerPhone: string;
  date: string;
  timeSlot: string;
  address: string;
  notes: string;
  status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled' | 'refunded';
  paymentStatus: 'pending' | 'paid' | 'refunded';
  totalAmount: number;
  createdAt: any;
  updatedAt: any;
  completedAt?: any;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  serviceCount: number;
  featured: boolean;
  order: number;
  active: boolean;
  createdAt: any;
}

export interface Message {
  id: string;
  bookingId: string;
  senderId: string;
  senderName: string;
  receiverId: string;
  receiverName: string;
  message: string;
  type: 'text' | 'image' | 'file' | 'system';
  fileUrl?: string;
  fileName?: string;
  read: boolean;
  timestamp: any;
}

export interface Review {
  id: string;
  serviceId: string;
  bookingId: string;
  userId: string;
  userName: string;
  providerId: string;
  rating: number;
  comment: string;
  images?: string[];
  helpful: number;
  createdAt: any;
}

export interface Provider {
  id: string;
  userId: string;
  businessName: string;
  description: string;
  services: string[];
  location: string;
  phone: string;
  email: string;
  website?: string;
  socialMedia?: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
  };
  verified: boolean;
  rating: number;
  reviewCount: number;
  completedJobs: number;
  responseTime: number; // hours
  availability: {
    days: string[];
    startTime: string;
    endTime: string;
  };
  images: string[];
  documents: {
    license?: string;
    insurance?: string;
    certifications?: string[];
  };
  createdAt: any;
  updatedAt: any;
}

class DatabaseService {
  // ==================== USER OPERATIONS ====================
  static async createUser(userId: string, userData: Partial<User>): Promise<void> {
    try {
      const userRef = doc(db, 'users', userId);
      await setDoc(userRef, {
        ...userData,
        createdAt: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
        isProvider: false,
        isVerified: false,
      });
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  static async getUser(userId: string): Promise<User | null> {
    try {
      const userDoc = await getDoc(doc(db, 'users', userId));
      if (userDoc.exists()) {
        return { id: userDoc.id, ...userDoc.data() } as User;
      }
      return null;
    } catch (error) {
      console.error('Error getting user:', error);
      return null;
    }
  }

  static async updateUser(userId: string, userData: Partial<User>): Promise<void> {
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        ...userData,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  }

  // ==================== SERVICE OPERATIONS ====================
  static async getServices(categoryId?: string, lastDoc?: QueryDocumentSnapshot<DocumentData>): Promise<Service[]> {
    try {
      // Simple query without complex ordering for Expo Go
      let q = query(
        collection(db, 'services'),
        limit(20)
      );

      if (categoryId) {
        q = query(
          collection(db, 'services'),
          where('categoryId', '==', categoryId),
          limit(20)
        );
      }

      if (lastDoc) {
        q = query(q, startAfter(lastDoc));
      }

      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Service));
    } catch (error) {
      console.error('Error getting services:', error);
      // Return empty array for now - Firebase permissions need to be set up
      return [];
    }
  }

  static async getService(serviceId: string): Promise<Service | null> {
    try {
      const serviceDoc = await getDoc(doc(db, 'services', serviceId));
      if (serviceDoc.exists()) {
        return { id: serviceDoc.id, ...serviceDoc.data() } as Service;
      }
      return null;
    } catch (error) {
      console.error('Error getting service:', error);
      return null;
    }
  }

  static async searchServices(searchTerm: string): Promise<Service[]> {
    try {
      const q = query(
        collection(db, 'services'),
        where('active', '==', true),
        orderBy('rating', 'desc'),
        limit(50)
      );

      const snapshot = await getDocs(q);
      const services = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Service));

      // Client-side filtering for search
      return services.filter(service => 
        service.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        service.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        service.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    } catch (error) {
      console.error('Error searching services:', error);
      return [];
    }
  }

  // ==================== CATEGORY OPERATIONS ====================
  static async getCategories(): Promise<Category[]> {
    try {
      const q = query(
        collection(db, 'categories'),
        where('active', '==', true),
        orderBy('order', 'asc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Category));
    } catch (error) {
      console.error('Error getting categories:', error);
      return [];
    }
  }

  // ==================== BOOKING OPERATIONS ====================
  static async createBooking(bookingData: Omit<Booking, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    try {
      const bookingWithTimestamp = {
        ...bookingData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      const docRef = await addDoc(collection(db, 'bookings'), bookingWithTimestamp);
      return docRef.id;
    } catch (error) {
      console.error('Error creating booking:', error);
      throw error;
    }
  }

  static async getUserBookings(userId: string): Promise<Booking[]> {
    try {
      const q = query(
        collection(db, 'bookings'),
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Booking));
    } catch (error) {
      console.error('Error getting user bookings:', error);
      return [];
    }
  }

  static async getProviderBookings(providerId: string): Promise<Booking[]> {
    try {
      const q = query(
        collection(db, 'bookings'),
        where('providerId', '==', providerId),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Booking));
    } catch (error) {
      console.error('Error getting provider bookings:', error);
      return [];
    }
  }

  static async updateBookingStatus(bookingId: string, status: Booking['status']): Promise<void> {
    try {
      const bookingRef = doc(db, 'bookings', bookingId);
      await updateDoc(bookingRef, { 
        status,
        updatedAt: serverTimestamp(),
        ...(status === 'completed' && { completedAt: serverTimestamp() })
      });
    } catch (error) {
      console.error('Error updating booking status:', error);
      throw error;
    }
  }

  // ==================== MESSAGE OPERATIONS ====================
  static async sendMessage(messageData: Omit<Message, 'id' | 'timestamp'>): Promise<string> {
    try {
      const messageWithTimestamp = {
        ...messageData,
        timestamp: serverTimestamp(),
      };
      const docRef = await addDoc(collection(db, 'messages'), messageWithTimestamp);
      return docRef.id;
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  }

  static subscribeToMessages(bookingId: string, callback: (messages: Message[]) => void) {
    const messagesQuery = query(
      collection(db, 'messages'),
      where('bookingId', '==', bookingId),
      orderBy('timestamp', 'asc')
    );

    return onSnapshot(messagesQuery, (snapshot) => {
      const messages = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Message));
      callback(messages);
    });
  }

  static async markMessageAsRead(messageId: string): Promise<void> {
    try {
      const messageRef = doc(db, 'messages', messageId);
      await updateDoc(messageRef, { read: true });
    } catch (error) {
      console.error('Error marking message as read:', error);
      throw error;
    }
  }

  // ==================== REVIEW OPERATIONS ====================
  static async createReview(reviewData: Omit<Review, 'id' | 'createdAt'>): Promise<string> {
    try {
      const reviewWithTimestamp = {
        ...reviewData,
        helpful: 0,
        createdAt: serverTimestamp(),
      };
      const docRef = await addDoc(collection(db, 'reviews'), reviewWithTimestamp);
      return docRef.id;
    } catch (error) {
      console.error('Error creating review:', error);
      throw error;
    }
  }

  static async getServiceReviews(serviceId: string): Promise<Review[]> {
    try {
      const q = query(
        collection(db, 'reviews'),
        where('serviceId', '==', serviceId),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Review));
    } catch (error) {
      console.error('Error getting service reviews:', error);
      return [];
    }
  }

  // ==================== INITIALIZATION ====================
  static async initializeData(): Promise<void> {
    try {
      console.log('Initializing database with sample data...');

      // Initialize Categories
      const categories = [
        {
          name: 'Boya İşleri',
          description: 'Ev, ofis ve dış cephe boyama hizmetleri',
          icon: '🎨',
          color: '#FF6B6B',
          serviceCount: 0,
          featured: true,
          order: 1,
          active: true,
          createdAt: serverTimestamp()
        },
        {
          name: 'Nakliye',
          description: 'Ev taşıma, eşya taşıma ve kargo hizmetleri',
          icon: '🚚',
          color: '#4ECDC4',
          serviceCount: 0,
          featured: true,
          order: 2,
          active: true,
          createdAt: serverTimestamp()
        },
        {
          name: 'Tamir Hizmetleri',
          description: 'Elektronik, mobilya ve genel tamir işleri',
          icon: '🔧',
          color: '#45B7D1',
          serviceCount: 0,
          featured: true,
          order: 3,
          active: true,
          createdAt: serverTimestamp()
        },
        {
          name: 'Temizlik',
          description: 'Ev, ofis ve detaylı temizlik hizmetleri',
          icon: '🧹',
          color: '#96CEB4',
          serviceCount: 0,
          featured: true,
          order: 4,
          active: true,
          createdAt: serverTimestamp()
        },
        {
          name: 'Elektrik İşleri',
          description: 'Elektrik tesisatı ve aydınlatma hizmetleri',
          icon: '⚡',
          color: '#FECA57',
          serviceCount: 0,
          featured: false,
          order: 5,
          active: true,
          createdAt: serverTimestamp()
        }
      ];

      for (const category of categories) {
        await addDoc(collection(db, 'categories'), category);
      }

      console.log('Database initialization completed successfully!');
    } catch (error) {
      console.error('Error initializing database:', error);
    }
  }
}

export default DatabaseService;