/* Firebase Messaging service worker. Replace config values with your Firebase Web App values. */
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');
firebase.initializeApp({apiKey:'YOUR_FIREBASE_WEB_API_KEY',authDomain:'YOUR_PROJECT.firebaseapp.com',projectId:'YOUR_FIREBASE_PROJECT_ID',messagingSenderId:'YOUR_SENDER_ID',appId:'YOUR_FIREBASE_APP_ID'});
const messaging=firebase.messaging();messaging.onBackgroundMessage(payload=>{const title=payload.notification?.title||'FinWise AI';self.registration.showNotification(title,{body:payload.notification?.body||'You have a new update.',icon:'/favicon.ico',data:payload.data||{}})});
