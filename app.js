import { 
  auth, 
  db,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  collection,
  addDoc,
  getDocs,
  getDoc,
  doc,
  query,
  where
} from './firebase-config.js';

// Toast function
function showToast(message, type = 'success') {
  const toastContainer = document.querySelector('.toast-container');
  const toast = document.createElement('div');
  toast.className = `toast align-items-center text-white bg-${type} border-0 show`;
  toast.setAttribute('role', 'alert');
  toast.innerHTML = `
    <div class="d-flex">
      <div class="toast-body">${message}</div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
    </div>
  `;
  toastContainer.appendChild(toast);
  
  setTimeout(() => {
    toast.remove();
  }, 3000);
}

// Loader functions
function showLoader() {
  const loader = document.createElement('div');
  loader.className = 'position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center';
  loader.style.backgroundColor = 'rgba(255,255,255,0.8)';
  loader.style.zIndex = '9999';
  loader.id = 'loader';
  loader.innerHTML = '<div class="loader"></div>';
  document.body.appendChild(loader);
}

function hideLoader() {
  const loader = document.getElementById('loader');
  if (loader) loader.remove();
}

// Check authentication state
onAuthStateChanged(auth, (user) => {
  if (user) {
    // User is signed in
    checkUserRole(user);
  }
});

// Check user role
async function checkUserRole(user) {
  try {
    const userDoc = await getDoc(doc(db, 'users', user.uid));
    if (userDoc.exists()) {
      const userData = userDoc.data();
      if (userData.role === 'admin') {
        window.location.href = 'admin-dashboard.html';
      } else {
        window.location.href = 'student-dashboard.html';
      }
    }
  } catch (error) {
    console.error('Error checking user role:', error);
  }
}

// Login form handler
const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    showLoader();
    
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      showToast('Login successful!');
      
      // Check user role and redirect
      const userDoc = await getDoc(doc(db, 'users', userCredential.user.uid));
      if (userDoc.exists()) {
        const userData = userDoc.data();
        if (userData.role === 'admin') {
          window.location.href = 'admin-dashboard.html';
        } else {
          window.location.href = 'student-dashboard.html';
        }
      }
    } catch (error) {
      showToast(error.message, 'danger');
    } finally {
      hideLoader();
    }
  });
}

// Signup form handler
const signupForm = document.getElementById('signupForm');
if (signupForm) {
  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const name = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('signupConfirmPassword').value;
    const phone = document.getElementById('signupPhone').value;
    const rollNo = document.getElementById('signupRollNo').value;
    const course = document.getElementById('signupCourse').value;
    
    // Validate passwords
    if (password !== confirmPassword) {
      showToast('Passwords do not match!', 'danger');
      return;
    }
    
    showLoader();
    
    try {
      // Create user in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      // Save user data to Firestore
      await addDoc(collection(db, 'users'), {
        uid: userCredential.user.uid,
        name,
        email,
        phone,
        rollNo,
        course,
        role: 'student',
        createdAt: new Date().toISOString()
      });
      
      showToast('Account created successfully!');
      window.location.href = 'student-dashboard.html';
    } catch (error) {
      showToast(error.message, 'danger');
    } finally {
      hideLoader();
    }
  });
}

// Logout function
export async function logout() {
  try {
    await signOut(auth);
    showToast('Logged out successfully');
    window.location.href = 'index.html';
  } catch (error) {
    showToast(error.message, 'danger');
  }
}

// Export functions for use in other pages
export { showToast, showLoader, hideLoader };