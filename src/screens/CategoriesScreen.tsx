import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface Category {
  id: string;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  serviceCount: number;
}

const categories: Category[] = [
  {
    id: '1',
    title: 'Boya İşleri',
    description: 'Ev, ofis ve dış cephe boyama hizmetleri',
    icon: 'brush-outline',
    color: '#FF6B6B',
    serviceCount: 156,
  },
  {
    id: '2',
    title: 'Nakliye',
    description: 'Ev taşıma, eşya taşıma ve kargo hizmetleri',
    icon: 'car-outline',
    color: '#4ECDC4',
    serviceCount: 89,
  },
  {
    id: '3',
    title: 'Tamir Hizmetleri',
    description: 'Elektronik, mobilya ve genel tamir işleri',
    icon: 'build-outline',
    color: '#45B7D1',
    serviceCount: 234,
  },
  {
    id: '4',
    title: 'Temizlik',
    description: 'Ev, ofis ve detaylı temizlik hizmetleri',
    icon: 'sparkles-outline',
    color: '#96CEB4',
    serviceCount: 178,
  },
  {
    id: '5',
    title: 'Elektrik İşleri',
    description: 'Elektrik tesisatı, aydınlatma ve elektrikçi hizmetleri',
    icon: 'flash-outline',
    color: '#FECA57',
    serviceCount: 67,
  },
  {
    id: '6',
    title: 'Su Tesisatı',
    description: 'Tesisat onarımı, sıhhi tesisat ve su kaçağı',
    icon: 'water-outline',
    color: '#FF9FF3',
    serviceCount: 92,
  },
  {
    id: '7',
    title: 'Bahçe Bakımı',
    description: 'Bahçe düzenleme, çiçek bakımı ve peyzaj',
    icon: 'leaf-outline',
    color: '#54A0FF',
    serviceCount: 45,
  },
  {
    id: '8',
    title: 'Klima ve Soğutma',
    description: 'Klima montajı, bakımı ve soğutma sistemleri',
    icon: 'thermometer-outline',
    color: '#5F27CD',
    serviceCount: 38,
  },
  {
    id: '9',
    title: 'Fotoğrafçılık',
    description: 'Etkinlik, düğün ve portre fotoğrafçılığı',
    icon: 'camera-outline',
    color: '#FF3838',
    serviceCount: 72,
  },
  {
    id: '10',
    title: 'Eğitim Hizmetleri',
    description: 'Özel ders, kurs ve dil eğitimi hizmetleri',
    icon: 'book-outline',
    color: '#2D98DA',
    serviceCount: 124,
  },
  {
    id: '11',
    title: 'Güvenlik',
    description: 'Güvenlik görevlisi ve güvenlik sistemleri',
    icon: 'shield-outline',
    color: '#20BF6B',
    serviceCount: 29,
  },
  {
    id: '12',
    title: 'Etkinlik Organizasyonu',
    description: 'Düğün, parti ve kurumsal etkinlik organizasyonu',
    icon: 'gift-outline',
    color: '#FA8231',
    serviceCount: 56,
  },
];

export default function CategoriesScreen() {
  const [searchText, setSearchText] = useState('');
  const [filteredCategories, setFilteredCategories] = useState(categories);

  const handleSearch = (text: string) => {
    setSearchText(text);
    if (text.trim() === '') {
      setFilteredCategories(categories);
    } else {
      const filtered = categories.filter(category =>
        category.title.toLowerCase().includes(text.toLowerCase()) ||
        category.description.toLowerCase().includes(text.toLowerCase())
      );
      setFilteredCategories(filtered);
    }
  };

  const renderCategory = ({ item }: { item: Category }) => (
    <TouchableOpacity style={styles.categoryCard}>
      <View style={styles.categoryContent}>
        <View style={[styles.iconContainer, { backgroundColor: item.color }]}>
          <Ionicons name={item.icon} size={28} color="white" />
        </View>
        
        <View style={styles.categoryInfo}>
          <Text style={styles.categoryTitle}>{item.title}</Text>
          <Text style={styles.categoryDescription}>{item.description}</Text>
          <Text style={styles.serviceCount}>{item.serviceCount} hizmet</Text>
        </View>
        
        <View style={styles.arrowContainer}>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Kategoriler</Text>
        <Text style={styles.headerSubtitle}>İhtiyacınız olan hizmeti bulun</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={20} color="#999" />
          <TextInput
            style={styles.searchInput}
            placeholder="Kategori ara..."
            value={searchText}
            onChangeText={handleSearch}
            placeholderTextColor="#999"
          />
          {searchText.length > 0 && (
            <TouchableOpacity onPress={() => handleSearch('')}>
              <Ionicons name="close-circle" size={20} color="#999" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Categories List */}
      <FlatList
        data={filteredCategories}
        renderItem={renderCategory}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />

      {/* No Results */}
      {filteredCategories.length === 0 && (
        <View style={styles.noResults}>
          <Ionicons name="search-outline" size={48} color="#999" />
          <Text style={styles.noResultsText}>Aradığınız kategori bulunamadı</Text>
          <Text style={styles.noResultsSubtext}>
            Farklı anahtar kelimeler deneyebilirsiniz
          </Text>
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
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: '#333',
  },
  listContainer: {
    padding: 20,
  },
  categoryCard: {
    backgroundColor: 'white',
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
  categoryContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  categoryDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 6,
    lineHeight: 18,
  },
  serviceCount: {
    fontSize: 12,
    color: '#007AFF',
    fontWeight: '500',
  },
  arrowContainer: {
    marginLeft: 12,
  },
  separator: {
    height: 12,
  },
  noResults: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  noResultsText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  noResultsSubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
});
