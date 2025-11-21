/**
 * Firebase Cloud Messaging Service
 * Handles FCM token management and notifications
 */

import { getToken, onMessage, Messaging } from 'firebase/messaging';
import { messaging } from '../config/firebaseConfig';
import { saveFcmToken, getFcmToken } from './api';

// VAPID key from Firebase Console (Cloud Messaging → Web Push certificates)
const VAPID_KEY = 'BHLZXy6YHswcxQTY_dO4egFS8ryu5sJN_g_nIyTd_8U1XNuCKsCXm_OiJk8qPdsd-ZKPDtgK94P80GqF99yMgYc';

/**
 * Request notification permission and get FCM token
 */
export const requestNotificationPermission = async (): Promise<string | null> => {
    try {
        console.log('[FCM] Starting permission request...');

        // Check if messaging is available
        if (!messaging) {
            console.error('[FCM] Firebase Messaging is not available');
            return null;
        }

        // Check if notifications are supported
        if (!('Notification' in window)) {
            console.error('[FCM] This browser does not support notifications');
            return null;
        }

        // Check if service worker is registered
        if ('serviceWorker' in navigator) {
            const registration = await navigator.serviceWorker.getRegistration();
            if (!registration) {
                console.error('[FCM] Service worker is not registered. Please wait for app initialization.');
                return null;
            }
            console.log('[FCM] Service worker is registered:', registration);
        }

        // Check current permission status
        const currentPermission = Notification.permission;
        console.log('[FCM] Current notification permission:', currentPermission);

        // Always request permission (this will show dialog if permission is 'default')
        // If permission is 'denied', this won't show dialog but will return 'denied'
        // If permission is 'granted', this will immediately return 'granted'
        console.log('[FCM] Requesting notification permission...');
        const permission = await Notification.requestPermission();
        console.log('[FCM] Permission result:', permission);

        if (permission === 'granted') {
            console.log('[FCM] Notification permission granted, getting token...');

            try {
                // Get FCM token
                const token = await getToken(messaging as Messaging, {
                    vapidKey: VAPID_KEY
                });

                if (token) {
                    console.log('[FCM] Token obtained successfully:', token.substring(0, 20) + '...');
                    // Save token to localStorage
                    saveFcmToken(token);
                    return token;
                } else {
                    console.error('[FCM] No registration token available. Check VAPID key and Firebase config.');
                    return null;
                }
            } catch (tokenError) {
                console.error('[FCM] Error getting token:', tokenError);
                return null;
            }
        } else if (permission === 'denied') {
            console.warn('[FCM] Notification permission is DENIED.');
            console.warn('[FCM] To enable notifications:');
            console.warn('[FCM] 1. Click the lock/info icon in the address bar');
            console.warn('[FCM] 2. Change Notifications from "Block" to "Allow"');
            console.warn('[FCM] 3. Reload the page and try again');
            return null;
        } else {
            console.warn('[FCM] Notification permission dismissed (default state)');
            return null;
        }
    } catch (error) {
        console.error('[FCM] Error in requestNotificationPermission:', error);
        return null;
    }
};

/**
 * Get current FCM token from localStorage or request new one
 */
export const getCurrentFCMToken = async (): Promise<string | null> => {
    console.log('[FCM] Getting current FCM token...');

    // Try to get token from localStorage first
    const storedToken = getFcmToken();

    if (storedToken) {
        console.log('[FCM] Found stored token:', storedToken.substring(0, 20) + '...');
        return storedToken;
    }

    console.log('[FCM] No stored token found, requesting new token...');

    // If no stored token, request permission and get new token
    return await requestNotificationPermission();
};

/**
 * Initialize FCM and set up message listener
 */
export const initializeFCM = async (): Promise<void> => {
    try {
        if (!messaging) {
            console.warn('Firebase Messaging is not available');
            return;
        }

        // Set up foreground message listener
        onMessage(messaging as Messaging, (payload) => {
            console.log('Message received in foreground:', payload);

            // Show notification
            if (payload.notification) {
                const { title, body, icon } = payload.notification;

                // Check if browser supports notifications
                if ('Notification' in window && Notification.permission === 'granted') {
                    new Notification(title || 'New Notification', {
                        body: body || '',
                        icon: icon || '/favicon.png',
                        badge: '/favicon.png',
                    });
                }
            }
        });

        console.log('FCM initialized successfully');
    } catch (error) {
        console.error('Error initializing FCM:', error);
    }
};

/**
 * Listen for foreground messages
 * Returns unsubscribe function
 */
export const onMessageListener = (callback: (payload: any) => void): (() => void) => {
    if (!messaging) {
        console.warn('Firebase Messaging is not available');
        return () => { };
    }

    return onMessage(messaging as Messaging, (payload) => {
        console.log('Message received:', payload);
        callback(payload);
    });
};
