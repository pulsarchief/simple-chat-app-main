import { initializeApp } from "firebase/app";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import {
    getFirestore,
    collection,
    doc,
    getDoc,
    getDocs,
    setDoc,
    deleteDoc,
    addDoc,
    updateDoc,
    serverTimestamp,
    query,
    where,
    Timestamp,
    enableIndexedDbPersistence,
    enableMultiTabIndexedDbPersistence,
    onSnapshotsInSync,
    disableNetwork,
    enableNetwork,
    connectFirestoreEmulator,
    increment,
    onSnapshot,
    orderBy
} from "firebase/firestore";

const firebaseConfig = {
    apiKey: import.meta.env.VITE_apiKey,
    authDomain: import.meta.env.VITE_authDomain,
    projectId: import.meta.env.VITE_projectId,
    storageBucket: import.meta.env.VITE_storageBucket,
    messagingSenderId: import.meta.env.VITE_messagingSenderId,
    appId: import.meta.env.VITE_appId,
    measurementId: import.meta.env.VITE_measurementId
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Enable offline persistence
enableIndexedDbPersistence(db).catch(err => {
    if (err.code === "failed-precondition") {
        console.warn(
            "Multiple tabs open, persistence can only be enabled in one tab at a time."
        );
    } else if (err.code === "unimplemented") {
        console.warn("The current browser does not support persistence.");
    }
});

// Export all Firebase functions and instances
export {
    app,
    auth,
    db,
    collection,
    doc,
    getDoc,
    getDocs,
    setDoc,
    deleteDoc,
    addDoc,
    updateDoc,
    serverTimestamp,
    query,
    where,
    Timestamp,
    increment,
    onSnapshot,
    orderBy
};

export default app;
