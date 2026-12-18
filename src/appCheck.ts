import { initializeAppCheck, ReCaptchaV3Provider, type AppCheck } from "firebase/app-check";
import { app } from "./firebase";

/**
 * App Check is optional during local development. Set
 * VITE_FIREBASE_APPCHECK_SITE_KEY only after registering the web app in
 * Firebase App Check. Do not enforce App Check in Firebase Console until
 * every deployed client has been verified.
 */
let appCheckInstance: AppCheck | null = null;
const siteKey = import.meta.env.VITE_FIREBASE_APPCHECK_SITE_KEY;

if (typeof window !== "undefined" && siteKey) {
  appCheckInstance = initializeAppCheck(app, {
    provider: new ReCaptchaV3Provider(siteKey),
    isTokenAutoRefreshEnabled: true,
  });
}

export const appCheck = appCheckInstance;
