import { getFirebase } from "./firebase-config.js";

async function getNumber() {
  const fb = await getFirebase();
  if (!fb) return "";
  const {doc,getDoc} = fb.firestoreSdk;
  const snap = await getDoc(doc(fb.firestore,"website_settings","public"));
  return snap.exists() ? String(snap.data().whatsappNumber || "").replace(/\D/g,"") : "";
}

async function openMessage(message) {
  try{
    const number = await getNumber();
    if (!number) {
      window.dispatchEvent(new CustomEvent("cocoroo:toast",{detail:{message:"WhatsApp contact is not configured yet. Please check back soon.",error:true}}));
      return;
    }
    window.location.href = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  }catch(error){
    window.dispatchEvent(new CustomEvent("cocoroo:toast",{detail:{message:`Could not load WhatsApp contact: ${error.message}`,error:true}}));
  }
}

export function enquireProduct(product) {
  return openMessage(`Hello COCOROO Admin, I am interested in ${product.name}. Product ID: ${product.id}. Price: ₹${product.price}. Please share more details.`);
}

export function enquireSeller() {
  return openMessage("Hello COCOROO Admin, I want to list my Hens/Birds on your website. Please share the details.");
}
