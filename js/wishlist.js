import { getFirebase,waitForUser } from "./firebase-config.js";

const KEY = "cocoroo_wishlist";
export function getWishlist() {
  try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
}
export async function getSavedWishlist() {
  const fb=await getFirebase();
  if(!fb)return getWishlist();
  const user=await waitForUser(fb);
  if(!user)return [];
  const {collection,getDocs}=fb.firestoreSdk;
  const snapshot=await getDocs(collection(fb.firestore,"wishlists",user.uid,"items"));
  const ids=snapshot.docs.map(item=>item.id);
  localStorage.setItem(KEY,JSON.stringify(ids));
  return ids;
}
export async function toggleWishlist(productId) {
  const fb = await getFirebase();
  if (fb) {
    const user = fb.auth.currentUser;
    if (!user) throw new Error("Please sign in to save your wishlist.");
    const {doc,setDoc,deleteDoc,getDoc} = fb.firestoreSdk;
    const ref = doc(fb.firestore,"wishlists",user.uid,"items",productId);
    if ((await getDoc(ref)).exists()) {
      await deleteDoc(ref);
      localStorage.setItem(KEY,JSON.stringify(getWishlist().filter(id => id !== productId)));
    } else {
      await setDoc(ref,{productId,createdAt:Date.now()});
      localStorage.setItem(KEY,JSON.stringify([...new Set([...getWishlist(),productId])]));
    }
    return;
  }
  const list = getWishlist();
  const next = list.includes(productId) ? list.filter(id => id !== productId) : [...list,productId];
  localStorage.setItem(KEY,JSON.stringify(next));
}
