import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import DatabaseService from '../services/DatabaseService';
import { useAuth } from '../contexts/AuthContext';

interface Message {
  id: string;
  sender: string;
  lastMessage: string;
  timestamp: string;
  unreadCount: number;
  avatar: string;
  online: boolean;
  serviceType: string;
}

const messages: Message[] = [
  {
    id: '1',
    sender: 'Ahmet Boya',
    lastMessage: 'Ev boyama işi için yarın gelebilirim. Hangi saatte uygun?',
    timestamp: '14:30',
    unreadCount: 2,
    avatar: 'https://via.placeholder.com/50x50/FF6B6B/FFFFFF?text=AB',
    online: true,
    serviceType: 'Boya İşleri',
  },
  {
    id: '2',
    sender: 'Hızlı Nakliye',
    lastMessage: 'Taşıma işlemi tamamlandı. Teşekkürler!',
    timestamp: '12:15',
    unreadCount: 0,
    avatar: 'https://via.placeholder.com/50x50/4ECDC4/FFFFFF?text=HN',
    online: false,
    serviceType: 'Nakliye',
  },
  {
    id: '3',
    sender: 'Elektrikçi Mehmet',
    lastMessage: 'Fotoğrafları gördüm, malzemeleri getireceğim.',
    timestamp: '10:45',
    unreadCount: 1,
    avatar: 'https://via.placeholder.com/50x50/FECA57/FFFFFF?text=EM',
    online: true,
    serviceType: 'Elektrik',
  },
  {
    id: '4',
    sender: 'Temizlik Pro',
    lastMessage: 'Haftalık temizlik için randevu alalım.',
    timestamp: 'Dün',
    unreadCount: 0,
    avatar: 'https://via.placeholder.com/50x50/96CEB4/FFFFFF?text=TP',
    online: false,
    serviceType: 'Temizlik',
  },
  {
    id: '5',
    sender: 'Klima Teknisyeni',
    lastMessage: 'Servis işlemi yarın saat 14:00\'da.',
    timestamp: 'Dün',
    unreadCount: 0,
    avatar: 'https://via.placeholder.com/50x50/5F27CD/FFFFFF?text=KT',
    online: false,
    serviceType: 'Klima',
  },
];

export default function MessagesScreen() {
  const navigation: any = useNavigation();
  const { user } = useAuth();
  const [items, setItems] = React.useState<Message[]>(messages);

  React.useEffect(() => {
    (async () => {
      try {
        if (!user?.uid) return;
        const bookings = await DatabaseService.getUserBookings(user.uid);
        if (bookings.length > 0) {
          setItems(bookings.map((b: any) => ({
            id: b.id,
            sender: b.providerName,
            lastMessage: 'Rezervasyon oluşturuldu',
            timestamp: 'şimdi',
            unreadCount: 0,
            avatar: 'https://via.placeholder.com/50x50/4ECDC4/FFFFFF?text=HS',
            online: false,
            serviceType: b.serviceName,
          })));
        }
      } catch { /* ignore */ }
    })();
  }, [user?.uid]);

  const renderMessage = ({ item }: { item: Message }) => (
    <TouchableOpacity 
      style={styles.messageCard}
      onPress={() => navigation.navigate('Chat', { booking: { id: item.id, serviceName: item.serviceType, providerName: item.sender } })}
    >
      <View style={styles.avatarContainer}>
        <Image source={{ uri: item.avatar }} style={styles.avatar} />
        {item.online && <View style={styles.onlineIndicator} />}
      </View>
      
      <View style={styles.messageContent}>
        <View style={styles.messageHeader}>
          <View style={styles.senderInfo}>
            <Text style={styles.senderName}>{item.sender}</Text>
            <Text style={styles.serviceType}>{item.serviceType}</Text>
          </View>
          <View style={styles.timeContainer}>
            <Text style={styles.timestamp}>{item.timestamp}</Text>
            {item.unreadCount > 0 && (
              <View style={styles.unreadBadge}>
                <Text style={styles.unreadCount}>{item.unreadCount}</Text>
              </View>
            )}
          </View>
        </View>
        
        <Text 
          style={[
            styles.lastMessage, 
            item.unreadCount > 0 && styles.unreadMessage
          ]}
          numberOfLines={2}
        >
          {item.lastMessage}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mesajlar</Text>
        <TouchableOpacity style={styles.searchButton}>
          <Ionicons name="search-outline" size={24} color="#007AFF" />
        </TouchableOpacity>
      </View>

      {/* Messages List */}
      <FlatList
        data={items}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />

      {/* Empty State */}
      {messages.length === 0 && (
        <View style={styles.emptyState}>
          <Ionicons name="chatbubbles-outline" size={64} color="#999" />
          <Text style={styles.emptyStateTitle}>Henüz mesajınız yok</Text>
          <Text style={styles.emptyStateText}>
            Hizmet sağlayıcılarla iletişime geçtiğinizde mesajlarınız burada görünecek.
          </Text>
          <TouchableOpacity style={styles.startChatButton}>
            <Text style={styles.startChatText}>Hizmet Ara</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  searchButton: {
    padding: 8,
  },
  listContainer: {
    backgroundColor: 'white',
  },
  messageCard: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: 'white',
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 12,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#4CAF50',
    borderWidth: 2,
    borderColor: 'white',
  },
  messageContent: {
    flex: 1,
  },
  messageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  senderInfo: {
    flex: 1,
  },
  senderName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  serviceType: {
    fontSize: 12,
    color: '#007AFF',
    fontWeight: '500',
  },
  timeContainer: {
    alignItems: 'flex-end',
  },
  timestamp: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  unreadBadge: {
    backgroundColor: '#007AFF',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  unreadCount: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  lastMessage: {
    fontSize: 14,
    color: '#666',
    lineHeight: 18,
  },
  unreadMessage: {
    color: '#333',
    fontWeight: '500',
  },
  separator: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginLeft: 82,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    backgroundColor: 'white',
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 20,
    marginBottom: 12,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 30,
  },
  startChatButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  startChatText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});
