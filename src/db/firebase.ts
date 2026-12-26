import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut as fbSignOut } from "firebase/auth";
import {
  getFirestore,
  initializeFirestore,
  doc,
  setDoc,
  type FirestoreSettings,
} from "firebase/firestore";
import { getStorage } from "firebase/storage";
import firebaseConfig from "../../firebase-applet-config.json";

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize Firebase Auth
export const auth = getAuth(app);

// Initialize Firestore with explicit database ID.
// Disable Fetch streaming transport so WebChannel uses XMLHttpRequest and avoids
// internal AbortController.abort() errors in proxied/sandboxed iframe environments.
const firestoreSettings: FirestoreSettings & { useFetchStreams?: boolean } = {
  experimentalAutoDetectLongPolling: true,
  useFetchStreams: false,
};

export const db = (() => {
  try {
    return initializeFirestore(app, firestoreSettings, firebaseConfig.firestoreDatabaseId);
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
})();

// Initialize Firebase Storage for cursor binary (.ani/.cur) & frame bundles
export const storage = getStorage(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

/**
 * Triggers Google Sign-In Popup via Firebase and syncs the user profile document.
 */
export async function signInWithGoogle() {
  const result = await signInWithPopup(auth, googleProvider);
  const user = result.user;
  const userPath = `users/${user.uid}`;

  // Ensure string fields satisfy Firestore security rule constraints even if displayName is null
  const safeEmail = (user.email || "").trim().slice(0, 320);
  const fallbackName = safeEmail ? safeEmail.split("@")[0] : "Creator";
  const safeDisplayName = (user.displayName || fallbackName).trim().slice(0, 120) || "Creator";

  try {
    const userRef = doc(db, "users", user.uid);
    await setDoc(
      userRef,
      {
        id: user.uid,
        email: safeEmail,
        display_name: safeDisplayName,
        updated_at: new Date().toISOString(),
      },
      { merge: true }
    );

    return user;
  } catch (error: any) {
    const errInfo = {
      error: error instanceof Error ? error.message : String(error),
      authInfo: {
        userId: user.uid,
        email: user.email,
        emailVerified: user.emailVerified,
        isAnonymous: user.isAnonymous,
        tenantId: user.tenantId,
        providerInfo:
          user.providerData?.map((provider) => ({
            providerId: provider.providerId,
            email: provider.email,
          })) || [],
      },
      operationType: "write",
      path: userPath,
    };
    console.error("Firestore Error: ", JSON.stringify(errInfo));
    throw new Error(JSON.stringify(errInfo));
  }
}

/**
 * Signs the current user out.
 */
export async function signOut() {
  try {
    await fbSignOut(auth);
  } catch (error) {
    console.error("Sign-out error:", error);
    throw error;
  }
}
