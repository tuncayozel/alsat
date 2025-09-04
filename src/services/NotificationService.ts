import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

// Bildirim davranışını ayarla
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

class NotificationService {
  static async requestPermissions() {
    try {
      // Expo Go'da remote notifications desteklenmez, sadece local
      if (Constants.appOwnership === 'expo') {
        console.log('📱 Expo Go: Sadece local notifications desteklenir');
        return true;
      }

      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'Default',
          importance: Notifications.AndroidImportance.DEFAULT,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#FF231F7C',
        });
      }

      if (Device.isDevice) {
        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;
        if (existingStatus !== 'granted') {
          const { status } = await Notifications.requestPermissionsAsync();
          finalStatus = status;
        }
        if (finalStatus !== 'granted') {
          console.warn('Bildirim izinleri verilmedi!');
          return false;
        }
      } else {
        console.warn('Fiziksel cihaz kullanmalısınız!');
        return false;
      }
      return true;
    } catch (error) {
      console.error('Permission request error:', error);
      return false;
    }
  }

  static async setupAndroidChannels() {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('booking_confirmations', {
        name: 'Rezervasyon Onayları',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
      
      await Notifications.setNotificationChannelAsync('chat_messages', {
        name: 'Sohbet Mesajları',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    }
  }

  static async sendTestNotification() {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Test Bildirimi! 📬",
        body: 'Bu bir test bildirimidir. Uygulamanız doğru çalışıyor!',
        data: { someData: 'goes here' },
      },
      trigger: { seconds: 1 },
    });
  }

  static async sendBookingNotification(status: 'confirmed' | 'cancelled', serviceTitle: string, dateTime: string) {
    let title = '';
    let body = '';
    let channelId = 'booking_confirmations';

    if (status === 'confirmed') {
      title = `Rezervasyon Onaylandı! ✅`;
      body = `${serviceTitle} hizmeti için ${dateTime} tarihli rezervasyonunuz onaylandı.`;
    } else if (status === 'cancelled') {
      title = `Rezervasyon İptal Edildi! ❌`;
      body = `${serviceTitle} hizmeti için ${dateTime} tarihli rezervasyonunuz iptal edildi.`;
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data: { type: 'booking', status, serviceTitle, dateTime },
        sound: 'default',
        channelId: Platform.OS === 'android' ? channelId : undefined,
      },
      trigger: { seconds: 1 },
    });
  }
}

export default NotificationService;
