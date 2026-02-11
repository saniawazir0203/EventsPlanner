import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";


const firebaseConfig = {
    apiKey: "AIzaSyBtkjS2oXCiLrDQFkkvCfT4d9xLLiGpD8M",
    authDomain: "eventsapp-27dfb.firebaseapp.com",
    projectId: "eventsapp-27dfb",
    storageBucket: "eventsapp-27dfb.firebasestorage.app",
    messagingSenderId: "1099056853538",
    appId: "1:1099056853538:web:94a8f362580a738fae507b",
};
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
