import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "road-traffic-management-44609.firebaseapp.com",
  databaseURL: "https://road-traffic-management-44609-default-rtdb.firebaseio.com",
  projectId: "road-traffic-management-44609",
  storageBucket: "road-traffic-management-44609.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
};

const app = initializeApp(firebaseConfig);
export const database = getDatabase(app);
