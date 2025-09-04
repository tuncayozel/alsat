import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';

export default function ServiceDetailScreen() {
  const navigation: any = useNavigation();
  const route: any = useRoute();
  const service = route.params?.service || {
    id: 'demo',
    title: 'Hizmet Detayı',
    description: 'Hizmet detay sayfası burada geliştirilecek.',
    provider: 'Hizmet Sağlayıcı',
    price: 100,
    rating: 4.8,
    image: 'https://via.placeholder.com/600x300/007AFF/FFFFFF?text=Hizmet',
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.imageWrapper}>
          <Image source={{ uri: service.image }} style={styles.coverImage} />
        </View>
        <View style={styles.content}>
          <Text style={styles.title}>{service.title}</Text>
          <Text style={styles.provider}>Sağlayıcı: {service.provider}</Text>
          <View style={styles.metaRow}>
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={16} color="#FFD700" />
              <Text style={styles.ratingText}>{service.rating}</Text>
            </View>
            <Text style={styles.price}>₺{service.price}</Text>
          </View>
          <Text style={styles.description}>{service.description}</Text>

          <TouchableOpacity
            style={styles.bookButton}
            onPress={() => navigation.navigate('Booking', { service })}
          >
            <Ionicons name="calendar" size={20} color="#FFF" />
            <Text style={styles.bookButtonText}>Rezervasyon Yap</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  imageWrapper: {
    backgroundColor: '#FFF',
  },
  coverImage: {
    width: '100%',
    height: 220,
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  provider: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  ratingText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 6,
  },
  price: {
    fontSize: 18,
    color: '#007AFF',
    fontWeight: 'bold',
  },
  description: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
  },
  bookButton: {
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
    marginTop: 20,
  },
  bookButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
