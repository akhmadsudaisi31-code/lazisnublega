import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBU1zB69G1BI57_4-tvCFJsRZKTLnx3V4g",
  authDomain: "lazisnublega.firebaseapp.com",
  projectId: "lazisnublega",
  storageBucket: "lazisnublega.firebasestorage.app",
  messagingSenderId: "167946577857",
  appId: "1:167946577857:web:4588bb8bbd1e5e49603140"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Services
export const db = getFirestore(app);
export const auth = getAuth(app);

export default app;
