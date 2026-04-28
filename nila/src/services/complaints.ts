import { db, storage } from '../lib/firebase';
import { collection, doc, addDoc, updateDoc, onSnapshot, serverTimestamp, query, orderBy, where } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export interface Complaint {
  id: string;
  userId: string;
  area: string;
  description: string;
  imageUrl: string;
  status: 'pending' | 'in_progress' | 'resolved';
  createdAt: any; // Firestore Timestamp
  location: { lat: number; lng: number } | null;
}

// Compress image using Canvas
const compressImage = (file: File): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 1024;
        const MAX_HEIGHT = 1024;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }
        
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        
        canvas.toBlob((blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Canvas to Blob conversion failed'));
          }
        }, 'image/jpeg', 0.7); // 70% quality compression
      };
      img.onerror = (error) => reject(error);
    };
    reader.onerror = (error) => reject(error);
  });
};

export const submitComplaint = async (data: {
  userId: string;
  area: string;
  description: string;
  imageFile?: File | null;
  location?: { lat: number; lng: number } | null;
}): Promise<string> => {
  try {
    let imageUrl = '';
    
    if (data.imageFile) {
      // Compress and Upload Image
      const compressedBlob = await compressImage(data.imageFile);
      const storageRef = ref(storage, \`complaints/\${Date.now()}_\${data.imageFile.name}\`);
      await uploadBytes(storageRef, compressedBlob);
      imageUrl = await getDownloadURL(storageRef);
    }

    const docRef = await addDoc(collection(db, 'complaints'), {
      userId: data.userId,
      area: data.area,
      description: data.description,
      imageUrl,
      status: 'pending',
      createdAt: serverTimestamp(),
      location: data.location || null
    });
    
    // Update document with its generated ID
    await updateDoc(docRef, { id: docRef.id });
    
    return docRef.id;
  } catch (error) {
    console.error('Error submitting complaint:', error);
    return Promise.reject(error);
  }
};

// Real-time subscription to user's complaints
export const subscribeToUserComplaints = (
  userId: string,
  callback: (complaints: Complaint[]) => void
) => {
  const q = query(
    collection(db, 'complaints'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(q, (snapshot) => {
    const complaints: Complaint[] = [];
    snapshot.forEach((doc) => {
      complaints.push(doc.data() as Complaint);
    });
    callback(complaints);
  }, (error) => {
    console.error('Error listening to user complaints:', error);
  });
};

// Real-time subscription to all complaints (Manager Dashboard)
export const subscribeToAllComplaints = (
  callback: (complaints: Complaint[]) => void
) => {
  const q = query(collection(db, 'complaints'), orderBy('createdAt', 'desc'));

  return onSnapshot(q, (snapshot) => {
    const complaints: Complaint[] = [];
    snapshot.forEach((doc) => {
      complaints.push(doc.data() as Complaint);
    });
    callback(complaints);
  }, (error) => {
    console.error('Error listening to all complaints:', error);
  });
};

// Manager action to update complaint status
export const updateComplaintStatus = async (
  complaintId: string, 
  newStatus: 'pending' | 'in_progress' | 'resolved'
) => {
  try {
    const complaintRef = doc(db, 'complaints', complaintId);
    await updateDoc(complaintRef, { status: newStatus });
  } catch (error) {
    console.error('Error updating complaint status:', error);
    return Promise.reject(error);
  }
};
