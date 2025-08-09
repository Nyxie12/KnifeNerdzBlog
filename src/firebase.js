import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, enableIndexedDbPersistence } from 'firebase/firestore';
import { getStorage, connectStorageEmulator } from 'firebase/storage';

const firebaseConfig = {
  // Replace with your Firebase config
  apiKey: "AIzaSyBg9EM9R8j7mkWKpmsOsgqMfjF6w6hdVq0",
  authDomain: "knifeblog-9724a.firebaseapp.com",
  projectId: "knifeblog-9724a",
  storageBucket: "knifeblog-9724a.appspot.com",
  messagingSenderId: "771242311259",
  appId: "1:771242311259:web:1b26021ef8e947f6ddc97e",
  measurementId: "G-5PLSLZW8FB"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

// Connect to emulators in development
if (process.env.NODE_ENV === 'development') {
  connectStorageEmulator(storage, 'localhost', 9198);
}

// Enable offline persistence with error handling
try {
  enableIndexedDbPersistence(db);
} catch (err) {
  if (err.code === 'failed-precondition') {
    console.warn('Multiple tabs open, persistence can only be enabled in one tab at a time.');
  } else if (err.code === 'unimplemented') {
    console.warn('The current browser does not support persistence.');
  }
}

// Export the app instance as well
export default app;

export { auth, db, storage }; 