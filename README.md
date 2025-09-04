# 🏠 Günlük İşler - Daily Services Platform

**Günlük işlerinizi kolaylaştıran mobil platform**

## 📱 Uygulama Hakkında

Günlük İşler, kullanıcıların günlük ihtiyaçları olan boya, nakliye, tamir, temizlik gibi hizmetler için güvenilir hizmet sağlayıcıları bulmasını sağlayan bir mobil platformdur.

## ✨ Özellikler

### 🔐 Kullanıcı Yönetimi
- Firebase Authentication entegrasyonu
- E-posta/şifre ile kayıt ve giriş
- Profil yönetimi ve düzenleme
- Güvenli oturum yönetimi

### 🏠 Ana Platform
- Hizmet kategorileri (Boya, Nakliye, Tamir, Temizlik vs.)
- Gelişmiş arama ve filtreleme
- Hizmet detay sayfaları
- Hizmet sağlayıcı profilleri

### 📅 Rezervasyon Sistemi
- Takvim entegrasyonu
- Saat dilimi seçimi
- Adres ve not ekleme
- Firestore veritabanı entegrasyonu

### 💬 Real-time Mesajlaşma
- Firebase Firestore tabanlı chat
- Rezervasyon bazlı mesajlaşma
- Anlık mesaj bildirimleri

### 🔔 Bildirim Sistemi
- Push notifications
- Rezervasyon durumu bildirimleri
- Test bildirimleri

## 🛠 Teknoloji Yığını

### Frontend
- **React Native** (Expo)
- **TypeScript**
- **React Navigation**
- **Expo Linear Gradient**
- **React Native Calendars**

### Backend & Services
- **Firebase Authentication**
- **Firebase Firestore**
- **Firebase Storage**
- **Firebase Cloud Messaging**

### Development Tools
- **Expo CLI**
- **EAS Build**
- **Metro Bundler**

## 🚀 Kurulum

### Gereksinimler
- Node.js (v18+)
- npm veya yarn
- Expo CLI
- Android Studio (Android için)
- Xcode (iOS için)

### Adımlar

1. **Repository klonlayın:**
```bash
git clone [repository-url]
cd GunlukIslerApp
```

2. **Dependencies yükleyin:**
```bash
npm install
```

3. **Firebase konfigürasyonu:**
```bash
# google-services.json dosyasını projeye ekleyin
# Firebase config bilgilerini src/config/firebase.ts dosyasında güncelleyin
```

4. **Uygulamayı başlatın:**
```bash
npm start
```

## 📦 Production Build

### Android APK Build
```bash
npm run build:android
```

### iOS Build
```bash
npm run build:ios
```

### Preview Build
```bash
npm run build:preview
```

## 🚀 Deploy

### Android Play Store
```bash
npm run submit:android
```

### iOS App Store
```bash
npm run submit:ios
```

## 📱 Test

### Development Test
1. Expo Go uygulamasını indirin
2. QR kodu okutun
3. Uygulamayı test edin

### Production Test
1. APK/IPA dosyasını cihaza yükleyin
2. Tüm özellikleri test edin

## 🔧 Geliştirme

### Project Structure
```
src/
├── components/         # Reusable components
├── contexts/          # React contexts
├── navigation/        # Navigation configuration
├── screens/          # Screen components
├── services/         # Firebase services
└── utils/           # Utility functions
```

### Firebase Collections
- `users` - Kullanıcı profilleri
- `services` - Hizmet listesi
- `bookings` - Rezervasyonlar
- `messages` - Mesajlar
- `reviews` - Değerlendirmeler

## 📄 Lisans

Bu proje MIT lisansı altında lisanslanmıştır.

## 👥 Katkıda Bulunma

1. Fork edin
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Commit edin (`git commit -m 'Add amazing feature'`)
4. Push edin (`git push origin feature/amazing-feature`)
5. Pull Request açın

## 📞 İletişim

- **Proje Sahibi**: [Your Name]
- **E-posta**: [your-email@example.com]
- **Website**: [your-website.com]

## 🎯 Roadmap

- [ ] Multi-language support
- [ ] Advanced filtering
- [ ] In-app payments
- [ ] Video calls
- [ ] Service provider dashboard
- [ ] Analytics dashboard

---

**🏠 Günlük İşler - Hayatınızı kolaylaştırın!**
