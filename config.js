// Firebase の設定（公開して問題ない値です。データの守りは firestore.rules が担います）
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyDOamphq-_lkGh9LNguNAokmlKSW3XbGoY",
  authDomain: "jpyc-map.firebaseapp.com",
  projectId: "jpyc-map",
  storageBucket: "jpyc-map.firebasestorage.app",
  messagingSenderId: "646375994562",
  appId: "1:646375994562:web:788a65c8db02f91355b75b"
};

// 「Xでログイン」の中継サーバー（Cloudflare Workers）
window.X_LOGIN_URL = "https://jpyc-x-login.ryobute27.workers.dev";
