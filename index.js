// Import the functions you need from the SDKs you need
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signOut, signInWithEmailAndPassword, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-auth.js";
import { getFirestore, collection, getDocs, getDoc, addDoc, deleteDoc, updateDoc, 
    onSnapshot, doc, query, where, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-firestore.js";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyDV9RZRjkMJ_5Iqv9O_4VkEeXR-ARN_c9g",
    authDomain: "fir-rejig.firebaseapp.com",
    projectId: "fir-rejig",
    storageBucket: "fir-rejig.firebasestorage.app",
    messagingSenderId: "563855572016",
    appId: "1:563855572016:web:7d56aab7436928474001f5"
};


// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize firebase services
const db = getFirestore(app);
/* old version of firestore
     const db = firebase.firestore()
     db.collection('food')
*/
const auth = getAuth(app); //used for auths

const colRef = collection(db, 'food');

//queries
// const q = query(colRef, where("vendor", "==", "Arco"), orderBy("name", "asc"))
const q = query(colRef, orderBy('createdAt'));

//get collection data
/*
getDocs(colRef)
    .then((snapshot) => {
        //console.log(snapshot.docs);
            let foodItems = [];
            snapshot.docs.forEach((doc) => {
            foodItems.push({ ...doc.data(), id: doc.id });
            });
            console.log("GetDocs Fooditems: ", foodItems);  
        }
        ).catch(err => {
        console.log("GetDocs ErrorMessage: " ,err.message);
  });
*/

// realtime collection data using onSnapshot: pass colRef or q // watching a collection
const unsubscribeCol = onSnapshot(q, (s) => {
    let foodItems = [];
    s.docs.forEach((d) => {
        foodItems.push({ ...d.data(), id: d.id });
    });
    console.log("onSnapshot Fooditems: ", foodItems);
});  

// adding new food item
const addFoodForm = document.querySelector('.add');
addFoodForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    try {
        // Get form values BEFORE async operation
        const name = addFoodForm.name.value.trim();
        const vendor = addFoodForm.vendor.value.trim();
    
        // Validate inputs (optional but recommended)
        if (!name || !vendor) {
            alert('Please fill in all fields');
            return;
        }
    
        // Wait for the document to be added
        const docRef = await addDoc(colRef, {
            name: name,
            vendor: vendor,
            createdAt: serverTimestamp()
        });
    
        console.log("Document added with ID: ", docRef.id);
        console.log("Full reference: ", docRef);
        
        // Reset the form
        addFoodForm.reset();
        
        // Optional: Show success message
        alert('Food item added successfully!');
    
    } catch (error) {
        console.error("Error adding document: ", error);
        alert('Failed to add food item: ' + error.message);
    }  

});

// deleting a food item
const deleteFoodForm = document.querySelector('.delete');
deleteFoodForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
        const docId = deleteFoodForm.id.value.trim();
        const docRef = doc(db, 'food', docId);

        const docSnapshot = await deleteDoc(docRef);

        console.log("docSnapshot: ", docSnapshot);
        
        console.log("Document deleted with ID: ", docId);
        alert('Food item deleted successfully!');
        deleteFoodForm.reset();
    } catch (err) {
        console.error("Error deleting document: ", e);
        alert('Failed to delete food item: ' + err.message);
    }
});

//get a single document
const docRef = doc(db, 'food', '1qoZUEfzBEgr42yGOSaN');
getDoc(docRef)
    .then((d) => {
        console.log("Single doc data: ", d.data(), "ID: ", d.id)
    }).catch((err) => {
        console.log("Single doc error: ", err.message);
    });

// watching a single document
const unsubscribeDoc = onSnapshot(docRef, (d) => {
    console.log("onSnapshot single doc data: ", d.data(), "ID: ", d.id)
});

//updating a document
const updateFoodForm = document.querySelector('.update');  
updateFoodForm.addEventListener('submit', async (e) => {
    e.preventDefault(); 
    try {
        const docId = updateFoodForm.id.value.trim();
        if (!docId) {
            alert('Please enter a document ID');
            return;
        }
        const docRef = doc(db, 'food', docId);  
        await updateDoc(docRef, {
            name: "Updated2 Name",
            vendor: "Updated2 Vendor"
        });
        alert('Food item updated successfully!');
        updateFoodForm.reset();
    } catch (err) {
        console.error("Error updating document: ", e);
        alert('Failed to update food item: ' + err.message);
    }   
}); 

//signing users up
const signUpForm = document.querySelector('.signup');
signUpForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    try{
        const email = signUpForm.email.value;
        const password = signUpForm.password.value;
        console.log("Email: ", email, "Password: ", password);
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        console.log("User created: ", cred.user);
    } catch(err){
        console.error("Error signing up: ", err.message);
    }
    
});

//log users in
const loginForm = document.querySelector('.login');
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
        const email = loginForm.emailL.value;
        const password = loginForm.passwordL.value;
        console.log("Email: ", email, "Password: ", password);
        const cred = await signInWithEmailAndPassword(auth, email, password);
        console.log("User logged in: ", cred.user);
    } catch(err){
        console.error("Error logging in: ", err.message);
    }
});

//log users out
const logoutButton = document.querySelector('.logout');
logoutButton.addEventListener('click', async () => {
    try {
        await signOut(auth);
        console.log("User logged out");   
    } catch(err) {
        console.error("Error logging out: ", err.message);
    }
});

//auth state change listener
const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
        console.log("User Status Changed: ", user);  
}); 

//unsubscribe from changes (call the functions returned by onSnapshot to stop listening)
const unsubscribeBtn = document.querySelector('.unsubscribe');
unsubscribeBtn.addEventListener('click', () => {
    // unsubscribe from collection changes
    unsubscribeCol();
    console.log("Unsubscribed from Collection");

    // unsubscribe from document changes
    unsubscribeDoc();
    console.log("Unsubscribed from Doc");

    // unsubscribe from auth changes
    unsubscribeAuth();
    console.log("Unsubscribed from Auth");
});
