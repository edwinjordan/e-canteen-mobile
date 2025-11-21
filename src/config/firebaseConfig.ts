/**
 * Firebase Configuration
 * Configure Firebase app for E-canteen application
 */

import { initializeApp } from 'firebase/app';
import { getMessaging, Messaging } from 'firebase/messaging';

const firebaseConfig = {
    apiKey: "AIzaSyDj9yJRzSQDkGzbuyv2pvvVvuhk86U8KoQ",
    authDomain: "e-canteen-4b064.firebaseapp.com",
    projectId: "e-canteen-4b064",
    storageBucket: "e-canteen-4b064.firebasestorage.app",
    messagingSenderId: "156562288864",
    appId: "1:156562288864:web:529d0539e531fc9b70e085",
    measurementId: "G-530HWCETX5"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Cloud Messaging
let messaging: Messaging | null = null;

try {
    // Try to initialize messaging
    // This will work in browsers that support it
    messaging = getMessaging(app);
    console.log('[Firebase] Messaging initialized successfully');
} catch (error) {
    console.error('[Firebase] Error initializing messaging:', error);
    console.warn('[Firebase] Messaging is not supported in this environment');
}

export { app, messaging };
