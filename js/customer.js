import {getFirebase,waitForUser} from "./firebase-config.js";

export async function requireCustomer() {
  const fb = await getFirebase();
  if (!fb) throw new Error("Firebase is not configured.");
  const user = await waitForUser(fb);
  if (!user) { location.href="login.html"; throw new Error("Please sign in to continue."); }
  return {fb,user};
}

export async function saveProfile(form) {
  const {fb,user} = await requireCustomer();
  const values = Object.fromEntries(new FormData(form));
  if(values.fullName && values.fullName!==user.displayName) await fb.authSdk.updateProfile(user,{displayName:values.fullName});
  if(values.email && values.email!==user.email) await fb.authSdk.updateEmail(user,values.email);
  await fb.firestoreSdk.setDoc(fb.firestoreSdk.doc(fb.firestore,"users",user.uid),values,{merge:true});
}

export async function getCustomerProfile() {
  const {fb,user}=await requireCustomer();
  const snapshot=await fb.firestoreSdk.getDoc(fb.firestoreSdk.doc(fb.firestore,"users",user.uid));
  return snapshot.exists()?snapshot.data():{};
}

export async function getPrivateAddress() {
  const {fb,user}=await requireCustomer();
  const snapshot=await fb.firestoreSdk.getDoc(fb.firestoreSdk.doc(fb.firestore,"users",user.uid,"private","address"));
  return snapshot.exists()?snapshot.data():{};
}

export async function saveAddress(form) {
  const {fb,user} = await requireCustomer();
  const values = Object.fromEntries(new FormData(form));
  await fb.firestoreSdk.setDoc(fb.firestoreSdk.doc(fb.firestore,"users",user.uid,"private","address"),values);
}

export async function submitEnquiry(form) {
  const {fb,user} = await requireCustomer();
  const values = Object.fromEntries(new FormData(form));
  await fb.firestoreSdk.addDoc(fb.firestoreSdk.collection(fb.firestore,"enquiries"),{
    ...values,userId:user.uid,status:"new",createdAt:Date.now()
  });
}

export async function deleteAccount() {
  const {fb,user} = await requireCustomer();
  const {collection,query,where,getDocs,writeBatch,doc,deleteDoc} = fb.firestoreSdk;
  const [privateDocs,wishlistItems,enquiries,notifications] = await Promise.all([
    getDocs(collection(fb.firestore,"users",user.uid,"private")),
    getDocs(collection(fb.firestore,"wishlists",user.uid,"items")),
    getDocs(query(collection(fb.firestore,"enquiries"),where("userId","==",user.uid))),
    getDocs(query(collection(fb.firestore,"notifications"),where("userId","==",user.uid)))
  ]);
  const ownedDocs=[...privateDocs.docs,...wishlistItems.docs,...enquiries.docs,...notifications.docs];
  for(let offset=0;offset<ownedDocs.length;offset+=450){
    const batch=writeBatch(fb.firestore);
    for(const item of ownedDocs.slice(offset,offset+450))batch.delete(item.ref);
    await batch.commit();
  }
  await fb.firestoreSdk.deleteDoc(fb.firestoreSdk.doc(fb.firestore,"users",user.uid));
  await fb.authSdk.deleteUser(user);
  localStorage.removeItem("cocoroo_wishlist");
}
