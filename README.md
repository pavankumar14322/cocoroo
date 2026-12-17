# COCOROO — Hens & Birds Marketplace

COCOROO is a responsive, static-first marketplace website built with HTML, CSS, and vanilla JavaScript. It only includes **hens and permitted birds**. The public preview uses clearly labeled sample listings; they are illustrative, not live offers.

## Run locally

No Node.js build step is required. From the repository root, run any static server, for example:

```sh
python3 -m http.server 8000
```

Open <http://localhost:8000>. Authentication, database, storage, and WhatsApp features stay unavailable until Firebase and an administrator contact number are configured. Wishlist buttons use browser LocalStorage only while Firebase is unconfigured.

## GitHub and Cloudflare Pages

- GitHub Pages: enable Pages for the `main` branch and `/ (root)` in repository Settings → Pages. The published site will be at <https://pavankumar14322.github.io/cocoroo/>.
- Cloudflare Pages: connect this repository, select the `main` branch, leave the build command empty, and set the build output directory to `/` (repository root). The site is plain static HTML/CSS/JS; there is no package installation or build artifact.
- The included `404.html` is used as the not-found page on supported static hosts.

## Firebase setup (required for live services)

1. Create a Firebase project and register a **Web app**. Enable Email/Password and Phone providers under Authentication. Add your local and deployed domain to Authentication's authorized domains. Configure reCAPTCHA as required for phone verification.
2. In `js/firebase-config.js`, replace the first line with the following Firebase **web app config** object from Project settings → Your apps:

   ```js
   const firebaseConfig = {
     apiKey: "YOUR_WEB_API_KEY",
     authDomain: "YOUR_PROJECT.firebaseapp.com",
     projectId: "YOUR_PROJECT_ID",
     storageBucket: "YOUR_PROJECT.firebasestorage.app",
     messagingSenderId: "YOUR_SENDER_ID",
     appId: "YOUR_WEB_APP_ID"
   };
   ```

   These web client values identify the project; they are not service-account credentials. Do not put private keys, Admin SDK credentials, or service-account JSON in this repository. `.env.example` is a reference for the web app's public config values only and is not read by a static site automatically.
3. Publish `firestore.rules` and `storage.rules` in Firebase. Review and test them against your project schema before enabling production traffic.
4. Provision authorized administrators using a trusted server/Admin SDK that sets the Firebase custom claim `{ admin: true }`. Never grant admin rights from browser code, Firestore documents, LocalStorage, or a user-editable flag. Keep the Admin SDK service-account key on that trusted server only.
5. Add the public settings document `website_settings/public` with `whatsappNumber` in international digits-only format (country code included, no `+`). This is intentionally unset in the preview; the website does not invent a phone number.
6. Firebase Storage uploads and customer account deletion are subject to configured Firebase quotas, provider setup, security rules, and recent-authentication requirements. For production privacy compliance, add your actual business contact, retention policy, and jurisdiction-specific legal language.

The public Firebase Web config must be supplied in the browser by the site owner. A small project config can be added as a script before the page's `type="module"` application script, or included in `firebase-config.js`; never copy a private credential into either location.

## Preview and payment safety

Demo products are declared in `js/products.js` and have `DEMO-` IDs. They are never presented as live published inventory. Live published products are read from Firestore only when Firebase is configured. No payment checkout or payment collection is implemented. Buyers should personally inspect a product and pay only at physical pickup if agreed with the seller. Verify applicable permits and local wildlife laws for birds.

## Current feature boundaries

- Customer email/password registration, login, reset, phone OTP, profile and address storage use Firebase when configured.
- The Admin portal requires an authenticated Firebase user carrying a server-issued `admin: true` custom claim. Demo mode never authorizes an admin.
- Admin actions, customer/enquiry management, and activity reporting require project provisioning and the corresponding rules. The static preview does not pretend those live operations succeeded.
- The provided security rules deny client writes to admin membership and restrict customer data by UID. Enquiry documents should use the supported fields (`userId`, optional `productId`, optional `message`, `status`, and `createdAt`).
