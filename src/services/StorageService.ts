import { ref, uploadBytes, getDownloadURL, deleteObject, listAll } from 'firebase/storage';
import { storage } from '../config/firebase';

export interface UploadResult {
  url: string;
  path: string;
  size: number;
  contentType: string;
}

class StorageService {
  // ==================== USER PROFILE IMAGES ====================
  static async uploadProfileImage(userId: string, file: File | Blob, fileName?: string): Promise<UploadResult> {
    try {
      const timestamp = Date.now();
      const name = fileName || `profile_${timestamp}`;
      const storageRef = ref(storage, `users/${userId}/profile/${name}`);
      
      const snapshot = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(snapshot.ref);
      
      return {
        url,
        path: snapshot.ref.fullPath,
        size: snapshot.metadata.size,
        contentType: snapshot.metadata.contentType || 'image/jpeg'
      };
    } catch (error) {
      console.error('Error uploading profile image:', error);
      throw error;
    }
  }

  static async deleteProfileImage(userId: string, imagePath: string): Promise<void> {
    try {
      const imageRef = ref(storage, imagePath);
      await deleteObject(imageRef);
    } catch (error) {
      console.error('Error deleting profile image:', error);
      throw error;
    }
  }

  // ==================== SERVICE IMAGES ====================
  static async uploadServiceImage(serviceId: string, file: File | Blob, fileName?: string): Promise<UploadResult> {
    try {
      const timestamp = Date.now();
      const name = fileName || `service_${timestamp}`;
      const storageRef = ref(storage, `services/${serviceId}/images/${name}`);
      
      const snapshot = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(snapshot.ref);
      
      return {
        url,
        path: snapshot.ref.fullPath,
        size: snapshot.metadata.size,
        contentType: snapshot.metadata.contentType || 'image/jpeg'
      };
    } catch (error) {
      console.error('Error uploading service image:', error);
      throw error;
    }
  }

  static async uploadMultipleServiceImages(serviceId: string, files: (File | Blob)[]): Promise<UploadResult[]> {
    try {
      const uploadPromises = files.map((file, index) => 
        this.uploadServiceImage(serviceId, file, `image_${index + 1}_${Date.now()}`)
      );
      
      return await Promise.all(uploadPromises);
    } catch (error) {
      console.error('Error uploading multiple service images:', error);
      throw error;
    }
  }

  static async getServiceImages(serviceId: string): Promise<string[]> {
    try {
      const imagesRef = ref(storage, `services/${serviceId}/images`);
      const result = await listAll(imagesRef);
      
      const urlPromises = result.items.map(itemRef => getDownloadURL(itemRef));
      return await Promise.all(urlPromises);
    } catch (error) {
      console.error('Error getting service images:', error);
      return [];
    }
  }

  // ==================== PROVIDER DOCUMENTS ====================
  static async uploadProviderDocument(
    providerId: string, 
    file: File | Blob, 
    documentType: 'license' | 'insurance' | 'certification' | 'other',
    fileName?: string
  ): Promise<UploadResult> {
    try {
      const timestamp = Date.now();
      const name = fileName || `${documentType}_${timestamp}`;
      const storageRef = ref(storage, `providers/${providerId}/documents/${name}`);
      
      const snapshot = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(snapshot.ref);
      
      return {
        url,
        path: snapshot.ref.fullPath,
        size: snapshot.metadata.size,
        contentType: snapshot.metadata.contentType || 'application/pdf'
      };
    } catch (error) {
      console.error('Error uploading provider document:', error);
      throw error;
    }
  }

  // ==================== CHAT ATTACHMENTS ====================
  static async uploadChatAttachment(
    bookingId: string,
    file: File | Blob,
    fileName?: string
  ): Promise<UploadResult> {
    try {
      const timestamp = Date.now();
      const name = fileName || `attachment_${timestamp}`;
      const storageRef = ref(storage, `chats/${bookingId}/attachments/${name}`);
      
      const snapshot = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(snapshot.ref);
      
      return {
        url,
        path: snapshot.ref.fullPath,
        size: snapshot.metadata.size,
        contentType: snapshot.metadata.contentType || 'application/octet-stream'
      };
    } catch (error) {
      console.error('Error uploading chat attachment:', error);
      throw error;
    }
  }

  // ==================== REVIEW IMAGES ====================
  static async uploadReviewImage(reviewId: string, file: File | Blob, fileName?: string): Promise<UploadResult> {
    try {
      const timestamp = Date.now();
      const name = fileName || `review_${timestamp}`;
      const storageRef = ref(storage, `reviews/${reviewId}/images/${name}`);
      
      const snapshot = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(snapshot.ref);
      
      return {
        url,
        path: snapshot.ref.fullPath,
        size: snapshot.metadata.size,
        contentType: snapshot.metadata.contentType || 'image/jpeg'
      };
    } catch (error) {
      console.error('Error uploading review image:', error);
      throw error;
    }
  }

  // ==================== GENERAL UTILITIES ====================
  static async deleteFile(filePath: string): Promise<void> {
    try {
      const fileRef = ref(storage, filePath);
      await deleteObject(fileRef);
    } catch (error) {
      console.error('Error deleting file:', error);
      throw error;
    }
  }

  static async getFileUrl(filePath: string): Promise<string> {
    try {
      const fileRef = ref(storage, filePath);
      return await getDownloadURL(fileRef);
    } catch (error) {
      console.error('Error getting file URL:', error);
      throw error;
    }
  }

  // ==================== FILE VALIDATION ====================
  static validateImage(file: File): { valid: boolean; error?: string } {
    const maxSize = 10 * 1024 * 1024; // 10MB
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

    if (file.size > maxSize) {
      return { valid: false, error: 'Dosya boyutu 10MB\'dan büyük olamaz.' };
    }

    if (!allowedTypes.includes(file.type)) {
      return { valid: false, error: 'Sadece JPEG, PNG, WebP ve GIF formatları desteklenir.' };
    }

    return { valid: true };
  }

  static validateDocument(file: File): { valid: boolean; error?: string } {
    const maxSize = 25 * 1024 * 1024; // 25MB
    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];

    if (file.size > maxSize) {
      return { valid: false, error: 'Dosya boyutu 25MB\'dan büyük olamaz.' };
    }

    if (!allowedTypes.includes(file.type)) {
      return { valid: false, error: 'Sadece PDF, resim ve Word belgeleri desteklenir.' };
    }

    return { valid: true };
  }

  // ==================== REACT NATIVE IMAGE HANDLING ====================
  static async uploadImageFromUri(
    uri: string,
    path: string,
    fileName?: string
  ): Promise<UploadResult> {
    try {
      // React Native specific implementation
      const response = await fetch(uri);
      const blob = await response.blob();
      
      const timestamp = Date.now();
      const name = fileName || `image_${timestamp}`;
      const storageRef = ref(storage, `${path}/${name}`);
      
      const snapshot = await uploadBytes(storageRef, blob);
      const url = await getDownloadURL(snapshot.ref);
      
      return {
        url,
        path: snapshot.ref.fullPath,
        size: snapshot.metadata.size,
        contentType: snapshot.metadata.contentType || 'image/jpeg'
      };
    } catch (error) {
      console.error('Error uploading image from URI:', error);
      throw error;
    }
  }
}

export default StorageService;
