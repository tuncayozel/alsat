# 🚀 Günlük İşler - Yayına Alma Rehberi

## 📋 Ön Gereksinimler

### 1️⃣ Hesap Kurulumları
```bash
# Firebase CLI kurulumu
npm install -g firebase-tools

# EAS CLI kurulumu  
npm install -g @expo/cli eas-cli

# Firebase'e giriş
firebase login

# Expo'ya giriş
npx expo login
```

### 2️⃣ Proje Hazırlığı
```bash
# Proje dizinine gidin
cd C:\Users\user\alsat\GunlukIslerApp

# Dependencies güncelleyin
npm install

# EAS projesini yapılandırın
eas build:configure
```

## 🔥 Firebase Deployment

### **Adım 1: Firebase Projesi Başlatma**
```bash
# Firebase projesini başlatın
firebase init

# Şu seçenekleri işaretleyin:
# [x] Firestore: Configure security rules and indexes files
# [x] Functions: Configure a Cloud Functions directory
# [x] Storage: Configure a security rules file for Cloud Storage
# [x] Hosting: Configure files for Firebase Hosting
```

### **Adım 2: Firestore Kurallarını Deploy Etme**
```bash
# Firestore rules ve indexes deploy
firebase deploy --only firestore
```

### **Adım 3: Storage Kurallarını Deploy Etme**
```bash
# Storage rules deploy
firebase deploy --only storage
```

### **Adım 4: Cloud Functions Deploy**
```bash
# Functions klasörüne gidin
cd functions

# Dependencies yükleyin
npm install

# TypeScript build
npm run build

# Ana dizine dönün
cd ..

# Functions deploy
firebase deploy --only functions
```

### **Adım 5: Web Hosting (Opsiyonel)**
```bash
# Web build oluşturun
npx expo export:web

# Hosting deploy
firebase deploy --only hosting
```

## 📱 Mobile App Deployment

### **Android APK Build**
```bash
# Development build
eas build --platform android --profile development

# Production build (Play Store)
eas build --platform android --profile production
```

### **iOS IPA Build**
```bash
# Development build
eas build --platform ios --profile development

# Production build (App Store)
eas build --platform ios --profile production
```

### **Her İki Platform**
```bash
# Her iki platform için build
eas build --platform all --profile production
```

## 🏪 Store Submission

### **Google Play Store**

1. **Google Play Console**'a gidin: https://play.google.com/console
2. **Yeni uygulama oluştur**
3. **Uygulama bilgilerini doldurun:**
   - Uygulama adı: "Günlük İşler"
   - Açıklama: "Günlük işlerinizi kolaylaştıran platform"
   - Kategori: "Lifestyle"
   - İletişim bilgileri

4. **AAB dosyasını yükleyin:**
```bash
# Production build tamamlandıktan sonra
eas submit --platform android
```

### **Apple App Store**

1. **App Store Connect**'e gidin: https://appstoreconnect.apple.com
2. **Yeni app oluşturun**
3. **App bilgilerini doldurun**
4. **IPA dosyasını yükleyin:**
```bash
# Production build tamamlandıktan sonra
eas submit --platform ios
```

## 🔧 Production Konfigürasyonu

### **Environment Variables Ayarlama**
```bash
# EAS secrets ayarlama
eas secret:create --scope project --name FIREBASE_API_KEY --value "your-api-key"
eas secret:create --scope project --name STRIPE_SECRET_KEY --value "your-stripe-key"
```

### **Firebase Security Rules Güncelleme**

**Firestore Rules (firestore.rules):**
- ✅ Kullanıcı bazlı erişim kontrolü
- ✅ Admin yetkilendirmesi
- ✅ Veri doğrulama

**Storage Rules (storage.rules):**
- ✅ Dosya boyutu limitleri
- ✅ Dosya türü kontrolleri
- ✅ Kullanıcı bazlı erişim

### **Performance Optimizations**
```bash
# Bundle analyzer
npx expo export --dump-assetmap

# Image optimization
npx expo optimize

# Dependencies audit
npm audit fix
```

## 📊 Monitoring ve Analytics

### **Firebase Analytics Setup**
1. Firebase Console → Analytics
2. Enable Google Analytics
3. Configure conversion events

### **Crashlytics Setup**
```bash
# Crashlytics plugin ekleyin
npx expo install expo-firebase-crashlytics
```

### **Performance Monitoring**
1. Firebase Console → Performance
2. Enable Performance Monitoring
3. Set up custom traces

## 🔄 Continuous Deployment

### **GitHub Actions Workflow**
```yaml
# .github/workflows/deploy.yml
name: Deploy to Firebase
on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - run: npm ci
      - run: npm run build
      
      - uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          repoToken: '${{ secrets.GITHUB_TOKEN }}'
          firebaseServiceAccount: '${{ secrets.FIREBASE_SERVICE_ACCOUNT }}'
          projectId: 'gunluk-isler-app'
```

## 🧪 Testing

### **Pre-deployment Tests**
```bash
# Lint check
npm run lint

# Type check
npx tsc --noEmit

# Test build
npx expo export

# Firebase emulator test
firebase emulators:start
```

### **Post-deployment Verification**
- [ ] Authentication flow
- [ ] Database read/write
- [ ] File upload/download
- [ ] Push notifications
- [ ] Payment processing (if implemented)

## 📱 Release Process

### **Version Management**
```bash
# Version güncelleme
npm version patch  # 1.0.0 → 1.0.1
npm version minor  # 1.0.0 → 1.1.0
npm version major  # 1.0.0 → 2.0.0

# Build number artırma (app.json)
# Android: versionCode
# iOS: buildNumber
```

### **Release Checklist**
- [ ] ✅ Firebase rules deployed
- [ ] ✅ Cloud functions deployed
- [ ] ✅ Mobile app built
- [ ] ✅ Store metadata updated
- [ ] ✅ Test accounts created
- [ ] ✅ Analytics configured
- [ ] ✅ Monitoring enabled

## 🆘 Troubleshooting

### **Common Issues**

**Build Failures:**
```bash
# Clear cache
eas build --clear-cache

# Check dependencies
npx expo doctor

# Update dependencies
npx expo install --fix
```

**Firebase Deployment Issues:**
```bash
# Check Firebase project
firebase projects:list

# Check permissions
firebase projects:addfirebase use gunluk-isler-app
```

**Store Rejection Issues:**
- Privacy policy URL gerekli
- App icons eksik
- Permissions açıklamaları yetersiz
- Test hesabı bilgileri eksik

## 📞 Support

**Firebase Support:**
- Firebase Console → Support
- https://firebase.google.com/support

**Expo Support:**
- https://docs.expo.dev/
- https://forums.expo.dev/

**Store Support:**
- Google Play Console → Support
- App Store Connect → Contact Us

---

## 🎉 Deployment Tamamlandı!

Uygulamanız artık tam olarak production'da çalışmaya hazır! 

**Final Checklist:**
- [x] ✅ Firebase entegrasyonu
- [x] ✅ Güvenlik kuralları
- [x] ✅ Cloud functions
- [x] ✅ Mobile app build
- [x] ✅ Store submission
- [x] ✅ Monitoring setup

**🚀 Başarılı deployment!** 🎊
