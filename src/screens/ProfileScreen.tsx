import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Image,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { LinearGradient } from 'expo-linear-gradient';

interface MenuOption {
  id: string;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  onPress: () => void;
}

export default function ProfileScreen() {
  const { user, logout } = useAuth();

  const handleMenuPress = (title: string) => {
    Alert.alert('Menü', `${title} seçildi`);
  };

  const menuOptions: MenuOption[] = [
    {
      id: '1',
      title: 'Kişisel Bilgiler',
      icon: 'person-outline',
      color: '#007AFF',
      onPress: () => handleMenuPress('Kişisel Bilgiler'),
    },
    {
      id: '2',
      title: 'Siparişlerim',
      icon: 'list-outline',
      color: '#4CAF50',
      onPress: () => handleMenuPress('Siparişlerim'),
    },
    {
      id: '3',
      title: 'Favorilerim',
      icon: 'heart-outline',
      color: '#FF5722',
      onPress: () => handleMenuPress('Favorilerim'),
    },
    {
      id: '4',
      title: 'Ödeme Yöntemleri',
      icon: 'card-outline',
      color: '#9C27B0',
      onPress: () => handleMenuPress('Ödeme Yöntemleri'),
    },
    {
      id: '5',
      title: 'Adreslerim',
      icon: 'location-outline',
      color: '#FF9800',
      onPress: () => handleMenuPress('Adreslerim'),
    },
    {
      id: '6',
      title: 'Bildirimler',
      icon: 'notifications-outline',
      color: '#2196F3',
      onPress: () => handleMenuPress('Bildirimler'),
    },
    {
      id: '9',
      title: 'Test Bildirimi',
      icon: 'notifications',
      color: '#007AFF',
      onPress: async () => {
        try {
          const NotificationService = (await import('../services/NotificationService')).default;
          await NotificationService.sendTestNotification();
          Alert.alert('Başarılı', 'Test bildirimi gönderildi!');
        } catch (error) {
          Alert.alert('Hata', 'Bildirim gönderilemedi.');
        }
      },
    },
    {
      id: '7',
      title: 'Yardım & Destek',
      icon: 'help-circle-outline',
      color: '#607D8B',
      onPress: () => handleMenuPress('Yardım & Destek'),
    },
    {
      id: '8',
      title: 'Hakkında',
      icon: 'information-circle-outline',
      color: '#795548',
      onPress: () => handleMenuPress('Hakkında'),
    },
  ];

  const handleLogout = () => {
    Alert.alert(
      'Çıkış Yap',
      'Hesabınızdan çıkmak istediğinizden emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        { text: 'Çıkış Yap', style: 'destructive', onPress: () => logout() },
      ]
    );
  };

  const renderMenuItem = (item: MenuOption) => (
    <TouchableOpacity key={item.id} style={styles.menuItem} onPress={item.onPress}>
      <View style={[styles.menuIcon, { backgroundColor: `${item.color}15` }]}>
        <Ionicons name={item.icon} size={20} color={item.color} />
      </View>
      <Text style={styles.menuTitle}>{item.title}</Text>
      <Ionicons name="chevron-forward" size={20} color="#999" />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <LinearGradient
          colors={['#007AFF', '#5856D6']}
          style={styles.header}
        >
          <View style={styles.profileContainer}>
            <Image
              source={{ uri: 'https://via.placeholder.com/100x100/FFFFFF/007AFF?text=U' }}
              style={styles.profileImage}
            />
            <Text style={styles.userName}>{user?.displayName || 'Kullanıcı'}</Text>
            <Text style={styles.userEmail}>{user?.email || 'email@example.com'}</Text>
            
            <TouchableOpacity style={styles.editButton}>
              <Ionicons name="create-outline" size={16} color="#007AFF" />
              <Text style={styles.editButtonText}>Profili Düzenle</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>12</Text>
            <Text style={styles.statLabel}>Tamamlanan</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>3</Text>
            <Text style={styles.statLabel}>Devam Eden</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>4.8</Text>
            <Text style={styles.statLabel}>Değerlendirme</Text>
          </View>
        </View>

        {/* Menu Items */}
        <View style={styles.menuContainer}>
          {menuOptions.map(renderMenuItem)}
        </View>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#FF3B30" />
          <Text style={styles.logoutText}>Çıkış Yap</Text>
        </TouchableOpacity>

        {/* App Version */}
        <Text style={styles.versionText}>Versiyon 1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    paddingTop: 40,
    paddingBottom: 30,
    alignItems: 'center',
  },
  profileContainer: {
    alignItems: 'center',
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 16,
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  userName: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  userEmail: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    marginBottom: 2,
  },
  userPhone: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    marginBottom: 16,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  editButtonText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    marginHorizontal: 20,
    marginTop: -20,
    borderRadius: 12,
    paddingVertical: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
  },
  statDivider: {
    width: 1,
    backgroundColor: '#E0E0E0',
  },
  menuContainer: {
    backgroundColor: 'white',
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  menuTitle: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    marginHorizontal: 20,
    marginTop: 20,
    paddingVertical: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  logoutText: {
    color: '#FF3B30',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  versionText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 12,
    marginTop: 20,
    marginBottom: 40,
  },
});
