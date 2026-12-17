import {getFirebase,waitForUser} from "./firebase-config.js";

export async function requireAdmin() {
  const fb = await getFirebase();
  if (!fb) throw new Error("Firebase is not configured. Admin functions remain unavailable in preview mode.");
  const user = await waitForUser(fb);
  if (!user) { location.href="index.html"; throw new Error("Sign in with an authorized admin account."); }
  const token = await user.getIdTokenResult(true);
  if (token.claims.admin !== true) throw new Error("This account is not authorized as an Admin.");
  return {fb,user};
}

export async function adminSignIn(email,password) {
  const fb = await getFirebase();
  if (!fb) throw new Error("Firebase is not configured. Admin sign in is unavailable.");
  const user = (await fb.authSdk.signInWithEmailAndPassword(fb.auth,email,password)).user;
  const claims = await user.getIdTokenResult(true);
  if (claims.claims.admin !== true) {
    await fb.authSdk.signOut(fb.auth);
    throw new Error("This account is not authorized as an Admin.");
  }
  location.href="dashboard.html";
}

export async function saveProduct(productId,data) {
  const {fb} = await requireAdmin();
  const {setDoc,doc} = fb.firestoreSdk;
  await setDoc(doc(fb.firestore,"products",productId),{...data,updatedAt:Date.now()},{merge:true});
}

export async function archiveProduct(productId) {
  const {fb,user} = await requireAdmin();
  await fb.firestoreSdk.updateDoc(fb.firestoreSdk.doc(fb.firestore,"products",productId),{status:"archived",updatedAt:Date.now()});
  await recordActivity(fb,user,"product.archive",{productId});
}

export async function publishProduct(productId) {
  const {fb,user} = await requireAdmin();
  await fb.firestoreSdk.updateDoc(fb.firestoreSdk.doc(fb.firestore,"products",productId),{status:"published",updatedAt:Date.now()});
  await recordActivity(fb,user,"product.publish",{productId});
}

export async function listAdminDocs(collectionName) {
  const {fb} = await requireAdmin();
  const snapshot = await fb.firestoreSdk.getDocs(fb.firestoreSdk.collection(fb.firestore,collectionName));
  return snapshot.docs.map(item=>({id:item.id,...item.data()}));
}

export async function updateEnquiryStatus(enquiryId,status) {
  const {fb,user} = await requireAdmin();
  if (!["new","in_progress","resolved"].includes(status)) throw new Error("Invalid enquiry status.");
  await fb.firestoreSdk.updateDoc(fb.firestoreSdk.doc(fb.firestore,"enquiries",enquiryId),{status,updatedAt:Date.now()});
  await recordActivity(fb,user,"enquiry.status",{enquiryId,status});
}

export async function savePublicSettings(whatsappNumber) {
  const {fb,user} = await requireAdmin();
  const number=whatsappNumber.replace(/\D/g,"");
  if(number && (number.length<8 || number.length>15)) throw new Error("Enter an international WhatsApp number with 8–15 digits, including country code.");
  await fb.firestoreSdk.setDoc(fb.firestoreSdk.doc(fb.firestore,"website_settings","public"),{whatsappNumber:number,updatedAt:Date.now()},{merge:true});
  await recordActivity(fb,user,"settings.update",{whatsappConfigured:Boolean(number)});
}

export async function uploadAdminFiles(files,folder) {
  const {fb} = await requireAdmin();
  const urls=[];
  for (const file of files) {
    if (!/^(image\/|video\/)/.test(file.type)) throw new Error(`Unsupported file type: ${file.name}`);
    const maxSize=file.type.startsWith("image/")?10:50;
    if(file.size>maxSize*1024*1024) throw new Error(`${file.name} exceeds the ${maxSize} MB limit.`);
    const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,"_");
    const path=`${folder}/${Date.now()}-${crypto.randomUUID()}-${safeName}`;
    const ref=fb.storageSdk.ref(fb.storage,path);
    await fb.storageSdk.uploadBytes(ref,file,{contentType:file.type});
    urls.push(await fb.storageSdk.getDownloadURL(ref));
  }
  return urls;
}

export async function recordActivity(fb,user,action,details={}) {
  await fb.firestoreSdk.addDoc(fb.firestoreSdk.collection(fb.firestore,"activity_logs"),{
    actorUid:user.uid,action,details,createdAt:Date.now()
  });
}

export async function saveBanner(data) {
  const {fb,user} = await requireAdmin();
  const id=crypto.randomUUID();
  await fb.firestoreSdk.setDoc(fb.firestoreSdk.doc(fb.firestore,"banners",id),{...data,status:"published",createdAt:Date.now()});
  await recordActivity(fb,user,"banner.create",{bannerId:id});
}

export async function archiveBanner(bannerId) {
  const {fb,user}=await requireAdmin();
  await fb.firestoreSdk.updateDoc(fb.firestoreSdk.doc(fb.firestore,"banners",bannerId),{status:"archived"});
  await recordActivity(fb,user,"banner.archive",{bannerId});
}

export async function saveCategories(categories) {
  const {fb,user} = await requireAdmin();
  const batch=fb.firestoreSdk.writeBatch(fb.firestore);
  for(const name of categories) batch.set(fb.firestoreSdk.doc(fb.firestore,"categories",name.toLowerCase().replaceAll(" ","-")),{name});
  await batch.commit();
  await recordActivity(fb,user,"categories.seed",{count:categories.length});
}
