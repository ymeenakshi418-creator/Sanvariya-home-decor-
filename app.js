import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore, collection, addDoc, doc, getDoc, setDoc, orderBy, query, onSnapshot } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// Firebase App Configuration
const firebaseConfig = {
  apiKey: "AIzaSyAJLpNf8lgLVWb7SOZzkGQRyjGbu74QzEQ",
  authDomain: "online-8bbb1.firebaseapp.com",
  projectId: "online-8bbb1",
  storageBucket: "online-8bbb1.firebasestorage.app",
  messagingSenderId: "931090258112",
  appId: "1:931090258112:web:c8812d379cde818d3e7525",
  measurementId: "G-WN1Q22HQBT"
};

// Initialize Services
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const malikEmail = "yadavsunny9680@gmail.com";

// --- 1. LOGIN & LOGOUT ---
window.googleLogin = function() {
    const provider = new GoogleAuthProvider();
    signInWithPopup(auth, provider).then(() => {
        window.location.reload();
    }).catch(err => console.error("Login Error:", err));
}

window.logout = function() {
    signOut(auth).then(() => window.location.reload());
}

// --- 2. SECURITY & STATE HANDLER ---
onAuthStateChanged(auth, async (user) => {
    if (user) {
        // Populate profile screen elements if present
        if(document.getElementById('user-name')) document.getElementById('user-name').innerText = user.displayName;
        if(document.getElementById('user-email')) document.getElementById('user-email').innerText = user.email;
        if(document.getElementById('login-box')) document.getElementById('login-box').style.display = 'none';
        if(document.getElementById('user-profile')) document.getElementById('user-profile').style.display = 'block';

        // Check verification in cloud firestore database
        const adminDocRef = doc(db, 'admins', user.email);
        const adminDocSnap = await getDoc(adminDocRef);

        if (user.email === malikEmail || adminDocSnap.exists()) {
            if(document.getElementById('go-admin')) document.getElementById('go-admin').style.display = 'block';
            if(document.getElementById('admin-link')) document.getElementById('admin-link').style.display = 'inline';
            
            // Show structural dashboard modules
            if(document.getElementById('admin-restricted-content')) document.getElementById('admin-restricted-content').style.display = 'block';
            if(document.getElementById('admin-denied-message')) document.getElementById('admin-denied-message').style.display = 'none';
            
            // Super admin component check
            if(document.getElementById('super-admin-only') && user.email === malikEmail) {
                document.getElementById('super-admin-only').style.display = 'block';
            }
        }
    }
});

// --- 3. PRODUCT CATALOG MANAGEMENT ---
const productForm = document.getElementById('product-form');
if (productForm) {
    productForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
            await addDoc(collection(db, 'products'), {
                name: document.getElementById('p-name').value,
                img: document.getElementById('p-img').value,
                price: document.getElementById('p-price').value,
                link: document.getElementById('p-link').value,
                platform: document.getElementById('p-platform').value,
                timestamp: new Date()
            });
            alert("Product Successfully Added to Website Catalog!");
            productForm.reset();
        } catch (error) {
            console.error("Upload Error Details:", error);
            alert("Database write failed. Verify Firestore Rules setup.");
        }
    });
}

// --- 4. REALTIME CONTENT ENGINE ---
const productContainer = document.getElementById('product-container');
if (productContainer) {
    const q = query(collection(db, 'products'), orderBy('timestamp', 'desc'));
    onSnapshot(q, (snapshot) => {
        let html = '';
        if(snapshot.empty) {
            html = '<p style="text-align:center; grid-column:1/-1; color:#999;">No products online. Use Admin Panel to upload.</p>';
        } else {
            snapshot.forEach(doc => {
                const p = doc.data();
                html += `
                    <div class="product-card">
                        <span class="platform-badge ${p.platform}">${p.platform}</span>
                        <img src="${p.img}" onerror="this.src='https://via.placeholder.com/300x320?text=No+Image'">
                        <div class="product-info">
                            <h3>${p.name}</h3>
                            <p class="price">₹${p.price}</p>
                            <button onclick="window.open('${p.link}', '_blank')" class="buy-btn">Order on ${p.platform}</button>
                        </div>
                    </div>
                `;
            });
        }
        productContainer.innerHTML = html;
    });
}

// --- 5. DELEGATED SUB-ADMIN REGISTRATION ---
window.grantAccess = async function() {
    const email = document.getElementById('new-admin-email').value.trim();
    if (email) {
        try {
            await setDoc(doc(db, 'admins', email), { role: "admin", assignedAt: new Date() });
            alert("Access parameters configured! " + email + " registered successfully.");
            document.getElementById('new-admin-email').value = '';
        } catch (error) {
            console.error("Authorization Error Matrix:", error);
            alert("Permission update failed.");
        }
    }
}
