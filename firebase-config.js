// Import Firebase SDK
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-app.js";
import { 
  getAuth, 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/10.7.0/firebase-auth.js";
import { 
  getFirestore, 
  collection,
  addDoc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  onSnapshot 
} from "https://www.gstatic.com/firebasejs/10.7.0/firebase-firestore.js";
import { 
  getStorage, 
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject 
} from "https://www.gstatic.com/firebasejs/10.7.0/firebase-storage.js";

// Firebase configuration - UPDATE WITH YOUR OWN
const firebaseConfig = {
  apiKey: "AIzaSyA_c7M9mk6noIgY8XnA_kfuauYy0_x8dKg",
  authDomain: "saylani-hub-ee46a.firebaseapp.com",
  projectId: "saylani-hub-ee46a",
  storageBucket: "saylani-hub-ee46a.firebasestorage.app",
  messagingSenderId: "713305971586",
  appId: "1:713305971586:web:36c72af3e8ddb8cd79cd9b",
  measurementId: "G-08LP8XRYXR"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

// Export everything
export {
  app,
  auth,
  db,
  storage,
  // Auth functions
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  // Firestore functions
  collection,
  addDoc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  onSnapshot,
  // Storage functions
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject
};