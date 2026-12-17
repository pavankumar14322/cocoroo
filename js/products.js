export const demoProducts = [
  {id:"DEMO-HEN-001",name:"Natu Kodi Pair",category:"Natu Kollu",type:"hens",location:"Guntur, Andhra Pradesh",price:2400,image:"assets/images/hen.svg",breed:"Aseel mix",age:"8 months",gender:"Pair",description:"Sample listing for preview only. Contact details and availability are not real.",health:"Demo information only",available:true},
  {id:"DEMO-HEN-002",name:"Healthy Country Hen",category:"Pettalu",type:"hens",location:"Warangal, Telangana",price:1800,image:"assets/images/hen.svg",breed:"Local country",age:"6 months",gender:"Female",description:"Sample listing for preview only. This is not a real seller listing.",health:"Demo information only",available:true},
  {id:"DEMO-HEN-003",name:"Young Kodi Punju",category:"Kodi Punjulu",type:"hens",location:"Ongole, Andhra Pradesh",price:3200,image:"assets/images/hen.svg",breed:"Aseel",age:"10 months",gender:"Male",description:"Sample listing for preview only. Product details are illustrative.",health:"Demo information only",available:true},
  {id:"DEMO-HEN-004",name:"Layer Hen Group",category:"Layer Hens",type:"hens",location:"Nellore, Andhra Pradesh",price:950,image:"assets/images/hen.svg",breed:"Layer",age:"5 months",gender:"Female",description:"Sample listing for preview only.",health:"Demo information only",available:true},
  {id:"DEMO-HEN-005",name:"Broiler Batch",category:"Broiler Hens",type:"hens",location:"Khammam, Telangana",price:450,image:"assets/images/hen.svg",breed:"Broiler",age:"7 weeks",gender:"Mixed",description:"Sample listing for preview only.",health:"Demo information only",available:true},
  {id:"DEMO-HEN-006",name:"Country Chickens",category:"Kodi Pillalu",type:"hens",location:"Kurnool, Andhra Pradesh",price:300,image:"assets/images/hen.svg",breed:"Local country",age:"4 weeks",gender:"Mixed",description:"Sample listing for preview only.",health:"Demo information only",available:true},
  {id:"DEMO-BIRD-001",name:"White Pekin Ducks",category:"Ducks",type:"birds",location:"Hyderabad, Telangana",price:1500,image:"assets/images/duck.svg",breed:"Pekin",age:"4 months",gender:"Pair",description:"Sample listing for preview only. Not a real live listing.",health:"Demo information only",available:true},
  {id:"DEMO-BIRD-002",name:"Fantail Pigeons",category:"Pigeons",type:"birds",location:"Vijayawada, Andhra Pradesh",price:2200,image:"assets/images/bird.svg",breed:"Fantail",age:"6 months",gender:"Pair",description:"Sample listing for preview only. Not a real live listing.",health:"Demo information only",available:true},
  {id:"DEMO-BIRD-003",name:"Permitted Budgerigars",category:"Parrots",type:"birds",location:"Visakhapatnam, Andhra Pradesh",price:2800,image:"assets/images/bird.svg",breed:"Budgerigar",age:"5 months",gender:"Pair",description:"Demo illustration only. Always verify local wildlife rules and permits before keeping or trading any bird.",health:"Demo information only",available:true},
  {id:"DEMO-BIRD-004",name:"Indian Runner Ducks",category:"Ducks",type:"birds",location:"Mysuru, Karnataka",price:1800,image:"assets/images/duck.svg",breed:"Indian Runner",age:"3 months",gender:"Pair",description:"Sample listing for preview only.",health:"Demo information only",available:true}
];

export const hensCategories = ["Natu Kollu","Kodi Punjulu","Pettalu","Kodi Pillalu","Layer Hens","Broiler Hens","Other Hens"];
export const birdsCategories = ["Ducks","Pigeons","Parrots","Other Permitted Birds"];

export async function getProducts() {
  const { getFirebase } = await import("./firebase-config.js");
  const fb = await getFirebase();
  if (!fb) return {products:demoProducts, demo:true};
  const {collection,getDocs,query,where} = fb.firestoreSdk;
  const snap = await getDocs(query(collection(fb.firestore,"products"),where("status","==","published")));
  const products = snap.docs.map(doc => ({id:doc.id,...doc.data()}));
  return {products, demo:false};
}

export function money(value) {
  return new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(Number(value)||0);
}
