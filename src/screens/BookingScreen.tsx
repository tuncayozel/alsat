import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import DatabaseService from '../services/DatabaseService';

interface TimeSlot {
  start: string;
  end: string;
  available: boolean;
}

interface BookingScreenProps {
  route: {
    params: {
      service: any;
    };
  };
  navigation: any;
}

export default function BookingScreen({ route, navigation }: BookingScreenProps) {
  const { service } = route.params;
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<TimeSlot | null>(null);
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const timeSlots: TimeSlot[] = [
    { start: '09:00', end: '11:00', available: true },
    { start: '11:00', end: '13:00', available: true },
    { start: '13:00', end: '15:00', available: false },
    { start: '15:00', end: '17:00', available: true },
    { start: '17:00', end: '19:00', available: true },
  ];

  const handleBooking = async () => {
    if (!selectedDate || !selectedTimeSlot || !address.trim()) {
      Alert.alert('Eksik Bilgi', 'Lütfen tüm alanları doldurun.');
      return;
    }

    if (!user) {
      Alert.alert('Hata', 'Giriş yapmanız gerekiyor.');
      return;
    }

    setIsLoading(true);

    try {
      const bookingData = {
        serviceId: service.id,
        serviceName: service.title,
        userId: user.uid,
        providerName: service.provider,
        date: selectedDate,
        timeSlot: `${selectedTimeSlot.start}-${selectedTimeSlot.end}`,
        address: address.trim(),
        notes: notes.trim(),
        status: 'pending' as const,
      };

      const bookingId = await DatabaseService.createBooking(bookingData);

      // Başarılı rezervasyon bildirimi gönder
      try {
        const NotificationService = (await import('../services/NotificationService')).default;
        await NotificationService.sendBookingNotification(
          'confirmed',
          service.title,
          `${selectedDate} ${selectedTimeSlot.start}-${selectedTimeSlot.end}`
        );
      } catch (error) {
        console.error('Error sending notification:', error);
      }

      Alert.alert(
        'Rezervasyon Oluşturuldu!',
        'Rezervasyonunuz başarıyla oluşturuldu. Hizmet sağlayıcısı en kısa sürede sizinle iletişime geçecek.',
        [
          {
            text: 'Tamam',
            onPress: () => navigation.navigate('Messages'),
          },
        ]
      );
    } catch (error) {
      console.error('Booking error:', error);
      Alert.alert('Hata', 'Rezervasyon oluşturulamadı. Lütfen tekrar deneyin.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <LinearGradient colors={['#F8F9FA', '#E3F2FD']} style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Rezervasyon</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.serviceCard}>
          <Text style={styles.serviceTitle}>{service.title}</Text>
          <Text style={styles.serviceProvider}>Hizmet Sağlayıcı: {service.provider}</Text>
          <Text style={styles.servicePrice}>₺{service.price}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📅 Tarih Seçin</Text>
          <Calendar
            onDayPress={(day) => setSelectedDate(day.dateString)}
            markedDates={{
              [selectedDate]: { selected: true, selectedColor: '#007AFF' },
            }}
            minDate={new Date().toISOString().split('T')[0]}
            theme={{
              selectedDayBackgroundColor: '#007AFF',
              todayTextColor: '#007AFF',
              arrowColor: '#007AFF',
            }}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⏰ Saat Seçin</Text>
          <View style={styles.timeSlots}>
            {timeSlots.map((slot, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.timeSlot,
                  selectedTimeSlot === slot && styles.selectedTimeSlot,
                  !slot.available && styles.unavailableTimeSlot,
                ]}
                onPress={() => slot.available && setSelectedTimeSlot(slot)}
                disabled={!slot.available}
              >
                <Text
                  style={[
                    styles.timeSlotText,
                    selectedTimeSlot === slot && styles.selectedTimeSlotText,
                    !slot.available && styles.unavailableTimeSlotText,
                  ]}
                >
                  {slot.start} - {slot.end}
                </Text>
                {!slot.available && (
                  <Text style={styles.unavailableLabel}>Dolu</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📍 Adres</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Hizmetin gerçekleştirileceği adres"
            value={address}
            onChangeText={setAddress}
            multiline
            numberOfLines={3}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📝 Notlar (Opsiyonel)</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Özel istekleriniz veya notlarınız"
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
          />
        </View>

        <TouchableOpacity
          style={[styles.bookButton, isLoading && styles.disabledButton]}
          onPress={handleBooking}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <>
              <Ionicons name="calendar" size={20} color="#FFF" />
              <Text style={styles.bookButtonText}>Rezervasyonu Onayla</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    paddingTop: 50,
  },
  backButton: {
    marginRight: 15,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  serviceCard: {
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  serviceTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  serviceProvider: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  servicePrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  timeSlots: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  timeSlot: {
    backgroundColor: '#FFF',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    minWidth: 120,
    alignItems: 'center',
  },
  selectedTimeSlot: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  unavailableTimeSlot: {
    backgroundColor: '#F5F5F5',
    borderColor: '#E0E0E0',
  },
  timeSlotText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  selectedTimeSlotText: {
    color: '#FFF',
  },
  unavailableTimeSlotText: {
    color: '#999',
  },
  unavailableLabel: {
    fontSize: 10,
    color: '#999',
    marginTop: 2,
  },
  textInput: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    textAlignVertical: 'top',
  },
  bookButton: {
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    borderRadius: 15,
    marginBottom: 30,
    gap: 10,
  },
  disabledButton: {
    backgroundColor: '#999',
  },
  bookButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
