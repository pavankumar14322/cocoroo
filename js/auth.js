import { getFirebase } from "./firebase-config.js";

export async function registerCustomer(form) {
  const fb = await getFirebase();
  if (!fb) throw new Error("Firebase is not configured. Add your Firebase web app configuration to enable account creation.");
  const data = Object.fromEntries(new FormData(form));
  if (data.password !== data.confirmPassword) throw new Error("Passwords do not match.");
  const credential = await fb.authSdk.createUserWithEmailAndPassword(fb.auth,data.email,data.password);
  await fb.authSdk.updateProfile(credential.user,{displayName:data.fullName});
  await fb.firestoreSdk.setDoc(fb.firestoreSdk.doc(fb.firestore,"users",credential.user.uid),{
    fullName:data.fullName,mobile:data.mobile,email:data.email,createdAt:Date.now()
  });
  return credential.user;
}

export async function signInCustomer(email,password) {
  const fb = await getFirebase();
  if (!fb) throw new Error("Firebase is not configured. Add your Firebase web app configuration to enable sign in.");
  return (await fb.authSdk.signInWithEmailAndPassword(fb.auth,email,password)).user;
}

export async function sendPasswordReset(email) {
  const fb = await getFirebase();
  if (!fb) throw new Error("Firebase is not configured. Add your Firebase web app configuration to enable password reset.");
  await fb.authSdk.sendPasswordResetEmail(fb.auth,email);
}

export async function signOut() {
  const fb = await getFirebase();
  if (!fb) { location.href = "login.html"; return; }
  await fb.authSdk.signOut(fb.auth);
  location.href = "login.html";
}

export async function sendPhoneCode(phoneNumber, recaptchaContainer) {
  const fb = await getFirebase();
  if (!fb) throw new Error("Firebase is not configured. Add your Firebase web app configuration to enable phone verification.");
  const verifier = new fb.authSdk.RecaptchaVerifier(fb.auth,recaptchaContainer,{size:"normal"});
  const confirmation = await fb.authSdk.signInWithPhoneNumber(fb.auth,phoneNumber,verifier);
  return {confirmation,verifier};
}
