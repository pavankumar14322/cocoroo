const firebaseConfig = {
  apiKey: "AIzaSyCAAu290vLvbhyClh0GXkO62AKoT7AwQGQ",
  authDomain: "cocoroo-296b5.firebaseapp.com",
  projectId: "cocoroo-296b5",
  storageBucket: "cocoroo-296b5.firebasestorage.app",
  messagingSenderId: "386883665073",
  appId: "1:386883665073:web:d8866c7d22d20ab48d3690"
};

let firebasePromise;
export async function getFirebase() {
  if (!firebaseConfig?.apiKey || !firebaseConfig?.projectId) return null;
  firebasePromise ||= (async () => {
    const [appSdk, authSdk, firestoreSdk, storageSdk] = await Promise.all([
      import("https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js"),
      import("https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js"),
      import("https://www.gstatic.com/firebasejs/11.0.2/firebase-storage.js")
    ]);
    const app = appSdk.initializeApp(firebaseConfig);
    return {
      app,
      auth: authSdk.getAuth(app),
      firestore: firestoreSdk.getFirestore(app),
      storage: storageSdk.getStorage(app),
      authSdk,
      firestoreSdk,
      storageSdk
    };
  })();
  return firebasePromise;
}

export const isFirebaseConfigured = () =>
  Boolean(firebaseConfig?.apiKey && firebaseConfig?.projectId);

export function waitForUser(fb) {
  return new Promise((resolve,reject) => {
    let unsubscribe;
    try {
      unsubscribe = fb.authSdk.onAuthStateChanged(fb.auth,user => {
        unsubscribe?.();
        resolve(user);
      },error => {
        unsubscribe?.();
        reject(error);
      });
    } catch (error) {
      reject(error);
    }
  });
}
