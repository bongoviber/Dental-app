import {
initializeAppCheck,
ReCaptchaV3Provider,
type AppCheck,
} from "firebase/app-check";

import { app } from "./firebase";

/**

* Firebase App Check is optional.
* Configure VITE_FIREBASE_APPCHECK_SITE_KEY
* only after registering the web app in Firebase.
* 
* Do not enable App Check enforcement until
* all deployed clients have been verified.
  */

let appCheckInstance: AppCheck | null = null;

const siteKey: string | undefined =
import.meta.env.VITE_FIREBASE_APPCHECK_SITE_KEY;

if (typeof window !== "undefined" && siteKey) {
appCheckInstance = initializeAppCheck(app, {
provider: new ReCaptchaV3Provider(siteKey),
isTokenAutoRefreshEnabled: true,
});
}

export const appCheck = appCheckInstance;