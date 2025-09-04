import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  FlatList,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import DatabaseService from '../services/DatabaseService';
import LoadingSpinner from '../components/LoadingSpinner';

interface ServiceCategory {
  id: string;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
}

interface PopularService {
  id: string;
  title: string;
  provider: string;
  rating: number;
  price: string;
  image: string;
}

const serviceCategories: ServiceCategory[] = [
  { id: '1', title: 'Boya İşleri', icon: 'brush-outline', color: '#FF6B6B' },
  { id: '2', title: 'Nakliye', icon: 'car-outline', color: '#4ECDC4' },
  { id: '3', title: 'Tamir', icon: 'build-outline', color: '#45B7D1' },
  { id: '4', title: 'Temizlik', icon: 'sparkles-outline', color: '#96CEB4' },
  { id: '5', title: 'Elektrik', icon: 'flash-outline', color: '#FECA57' },
  { id: '6', title: 'Su Tesisatı', icon: 'water-outline', color: '#FF9FF3' },
  { id: '7', title: 'Bahçe', icon: 'leaf-outline', color: '#54A0FF' },
  { id: '8', title: 'Diğer', icon: 'ellipsis-horizontal-outline', color: '#5F27CD' },
];

const fallbackServices: PopularService[] = [
  {
    id: '1',
    title: 'Ev Boyama Hizmeti',
    provider: 'Ahmet Boya',
    rating: 4.8,
    price: '₺1.500',
    image: 'https://via.placeholder.com/150x100/FF6B6B/FFFFFF?text=Boya',
  },
  {
    id: '2',
    title: 'Ev Taşıma',
    provider: 'Hızlı Nakliye',
    rating: 4.7,
    price: '₺800',
    image: 'https://via.placeholder.com/150x100/4ECDC4/FFFFFF?text=Nakliye',
  },
  {
    id: '3',
    title: 'Klima Bakımı',
    provider: 'Soğutma Teknisyeni',
    rating: 4.9,
    price: '₺200',
    image: 'https://via.placeholder.com/150x100/45B7D1/FFFFFF?text=Klima',
  },
];

export default function HomeScreen() {
  const navigation: any = useNavigation();
  const [searchText, setSearchText] = useState('');
  const [services, setServices] = useState<PopularService[]>(fallbackServices);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadServices = useCallback(async () => {
    try {
      setLoading(true);
      const fetchedServices = await DatabaseService.getServices();
      
      if (fetchedServices && fetchedServices.length > 0) {
        const mappedServices: PopularService[] = fetchedServices.slice(0, 10).map((s: any, idx: number) => ({
          id: s.id || String(idx + 1),
          title: s.title || 'Hizmet',
          provider: s.provider || s.providerName || 'Hizmet Sağlayıcısı',
          rating: s.rating || 4.5,
          price: `₺${s.price || 0}`,
          image: s.image || s.images?.[0] || 'https://via.placeholder.com/150x100/45B7D1/FFFFFF?text=Hizmet',
        }));
        setServices(mappedServices);
      }
    } catch (error) {
      console.error('Error loading services:', error);
      // Fallback services zaten set edilmiş
    } finally {
      setLoading(false);
    }
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadServices();
    setRefreshing(false);
  }, [loadServices]);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const filteredServices = useMemo(() => {
    if (!searchText.trim()) return services;
    return services.filter(service =>
      service.title.toLowerCase().includes(searchText.toLowerCase()) ||
      service.provider.toLowerCase().includes(searchText.toLowerCase())
    );
  }, [services, searchText]);

  const renderCategoryItem = useCallback(({ item }: { item: ServiceCategory }) => (
    <TouchableOpacity 
      style={styles.categoryCard}
      onPress={() => navigation.navigate('Categories')}
      activeOpacity={0.7}
    >
      <View style={[styles.categoryIcon, { backgroundColor: item.color }]}>
        <Ionicons name={item.icon} size={24} color="white" />
      </View>
      <Text style={styles.categoryTitle}>{item.title}</Text>
    </TouchableOpacity>
  ), [navigation]);

  const renderPopularService = useCallback(({ item }: { item: PopularService }) => (
    <TouchableOpacity 
      style={styles.serviceCard}
      onPress={() => navigation.navigate('ServiceDetail', { 
        service: {
          id: item.id,
          title: item.title,
          provider: item.provider,
          price: Number(String(item.price).replace(/[^0-9]/g, '')) || 0,
          rating: item.rating,
          image: item.image,
          description: `${item.title} hakkında detaylı bilgi.`,
        }
      })}
      activeOpacity={0.8}
    >
      <Image source={{ uri: item.image }} style={styles.serviceImage} />
      <View style={styles.serviceInfo}>
        <Text style={styles.serviceTitle} numberOfLines={2}>{item.title}</Text>
        <Text style={styles.serviceProvider} numberOfLines={1}>{item.provider}</Text>
        <View style={styles.ratingContainer}>
          <Ionicons name="star" size={14} color="#FFD700" />
          <Text style={styles.ratingText}>{item.rating}</Text>
          <Text style={styles.servicePrice}>{item.price}</Text>
        </View>
      </View>
    </TouchableOpacity>
  ), [navigation]);

  if (loading && services.length === 0) {
    return <LoadingSpinner text="Hizmetler yükleniyor..." />;
  }

  return (
    <ScrollView 
      style={styles.container} 
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header */}
      <LinearGradient
        colors={['#007AFF', '#5856D6']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.welcomeText}>Merhaba!</Text>
            <Text style={styles.headerTitle}>Hangi hizmete ihtiyacınız var?</Text>
          </View>
          <TouchableOpacity style={styles.notificationButton}>
            <Ionicons name="notifications-outline" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={20} color="#999" />
          <TextInput
            style={styles.searchInput}
            placeholder="Hizmet ara..."
            value={searchText}
            onChangeText={setSearchText}
            placeholderTextColor="#999"
          />
          {searchText.length > 0 && (
            <TouchableOpacity onPress={() => setSearchText('')}>
              <Ionicons name="close-circle" size={20} color="#999" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Categories */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Kategoriler</Text>
        <FlatList
          data={serviceCategories}
          renderItem={renderCategoryItem}
          keyExtractor={(item) => item.id}
          numColumns={4}
          scrollEnabled={false}
          contentContainerStyle={styles.categoriesGrid}
        />
      </View>

      {/* Popular Services */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {searchText ? `"${searchText}" için sonuçlar` : 'Popüler Hizmetler'}
          </Text>
          {!searchText && (
            <TouchableOpacity onPress={() => navigation.navigate('Categories')}>
              <Text style={styles.seeAllText}>Tümünü Gör</Text>
            </TouchableOpacity>
          )}
        </View>
        <FlatList
          data={filteredServices}
          renderItem={renderPopularService}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.servicesContainer}
          ListEmptyComponent={
            searchText ? (
              <View style={styles.emptyState}>
                <Ionicons name="search-outline" size={48} color="#999" />
                <Text style={styles.emptyText}>Sonuç bulunamadı</Text>
              </View>
            ) : null
          }
        />
      </View>

      {/* Quick Actions */}
      {!searchText && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Hızlı İşlemler</Text>
          <View style={styles.quickActions}>
            <TouchableOpacity style={styles.quickActionCard}>
              <Ionicons name="time-outline" size={24} color="#007AFF" />
              <Text style={styles.quickActionText}>Acil Hizmet</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickActionCard}>
              <Ionicons name="repeat-outline" size={24} color="#007AFF" />
              <Text style={styles.quickActionText}>Tekrarlı Hizmet</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickActionCard}>
              <Ionicons name="heart-outline" size={24} color="#007AFF" />
              <Text style={styles.quickActionText}>Favorilerim</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    paddingTop: 50,
    paddingBottom: 30,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  welcomeText: {
    color: 'white',
    fontSize: 16,
    opacity: 0.9,
  },
  headerTitle: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 4,
  },
  notificationButton: {
    padding: 8,
  },
  searchContainer: {
    paddingHorizontal: 20,
    marginTop: -15,
    marginBottom: 20,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: '#333',
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 25,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  seeAllText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '500',
  },
  categoriesGrid: {
    gap: 15,
  },
  categoryCard: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 5,
    marginVertical: 5,
  },
  categoryIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryTitle: {
    fontSize: 12,
    color: '#333',
    textAlign: 'center',
    fontWeight: '500',
  },
  servicesContainer: {
    paddingRight: 20,
  },
  serviceCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginRight: 15,
    width: 200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  serviceImage: {
    width: '100%',
    height: 120,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  serviceInfo: {
    padding: 12,
  },
  serviceTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  serviceProvider: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ratingText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
    flex: 1,
  },
  servicePrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickActionCard: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginHorizontal: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  quickActionText: {
    marginTop: 8,
    fontSize: 12,
    color: '#333',
    textAlign: 'center',
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 10,
  },
});