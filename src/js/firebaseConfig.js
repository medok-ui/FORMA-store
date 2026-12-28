// Import the functions you need from the SDKs you need
import { initializeApp } from 'firebase/app';
import { getAnalytics } from 'firebase/analytics';
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: 'AIzaSyBzG4Yu_JC4lQx4PuDa53ClPXn0FvEFT0U',
  authDomain: 'forma-2e562.firebaseapp.com',
  projectId: 'forma-2e562',
  storageBucket: 'forma-2e562.firebasestorage.app',
  messagingSenderId: '1031944900714',
  appId: '1:1031944900714:web:833a39bfcd59162d96ba13',
  measurementId: 'G-8FVPJ377HJ',
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
