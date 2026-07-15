// Firebase configuration for client-side app
// Get these values from Firebase Console > Project Settings > Your apps

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "your-web-api-key-here",
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "noted-422215.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "noted-422215",
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "noted-422215.appspot.com",
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ||
    "your-messaging-sender-id",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "your-web-app-id",
};

// Add these to your .env file:
// VITE_FIREBASE_API_KEY=your-firebase-api-key
// VITE_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
// VITE_FIREBASE_APP_ID=your-firebase-app-id
