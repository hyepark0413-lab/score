import {initializeApp} from "firebase/app";
import {getAuth} from "firebase/auth";
import {getDatabase} from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyDixWI19AqjrYIcYeqFNFjyzHRxfRgpeYA",
  authDomain: "react-app-7a799.firebaseapp.com",
  databaseURL: "https://react-app-7a799-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "react-app-7a799",
  storageBucket: "react-app-7a799.firebasestorage.app",
  messagingSenderId: "575678566723",
  appId: "1:575678566723:web:ed8baeef7a8a1e2e5f1ff6"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);
