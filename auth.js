import { 
  auth, 
  db,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  doc,
  setDoc,
  getDoc
} from './firebase-config.js';

// ==================== MAKE FUNCTIONS GLOBALLY AVAILABLE ====================
// Ye sabse important hai - functions ko window object par attach karo

// ==================== CHECK EXISTING USER ====================
onAuthStateChanged(auth, (user) => {
  if (user) {
    console.log('User already logged in:', user.email);
    checkUserRoleAndRedirect(user);
  }
});

// ==================== CHECK USER ROLE AND REDIRECT ====================
async function checkUserRoleAndRedirect(user) {
  try {
    const userDoc = await getDoc(doc(db, 'users', user.uid));
    
    if (userDoc.exists()) {
      const userData = userDoc.data();
      showToast(`Welcome back, ${userData.name}!`, 'success');
      
      setTimeout(() => {
        if (userData.role === 'admin') {
          window.location.href = 'admin-dashboard.html';
        } else {
          window.location.href = 'student-dashboard.html';
        }
      }, 1500);
    }
  } catch (error) {
    console.error('Error checking user role:', error);
  }
}

// ==================== SIGNUP FUNCTION ====================
// IMPORTANT: Is function ko globally accessible banane ke liye window object par attach karo
window.handleSignup = async function(event) {
  event.preventDefault();
  console.log('Signup form submitted');
  
  try {
    // Get form values
    const name = document.getElementById('signupName')?.value.trim();
    const email = document.getElementById('signupEmail')?.value.trim();
    const password = document.getElementById('signupPassword')?.value;
    const confirmPassword = document.getElementById('signupConfirmPassword')?.value;
    const phone = document.getElementById('signupPhone')?.value.trim();
    const rollNo = document.getElementById('signupRollNo')?.value.trim();
    const course = document.getElementById('signupCourse')?.value;
    const termsChecked = document.getElementById('termsCheck')?.checked;
    
    // Check if elements exist
    if (!name || !email || !password || !confirmPassword || !phone || !rollNo || !course) {
      showToast('Please fill in all fields', 'warning');
      return;
    }
    
    // Check terms
    if (!termsChecked) {
      showToast('Please accept terms and conditions', 'warning');
      return;
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showToast('Please enter a valid email address', 'warning');
      return;
    }
    
    // Validate password length
    if (password.length < 6) {
      showToast('Password must be at least 6 characters long', 'warning');
      return;
    }
    
    // Check password match
    if (password !== confirmPassword) {
      showToast('Passwords do not match', 'warning');
      return;
    }
    
    // Validate phone number
    const phoneRegex = /^[0-9]{11}$/;
    if (!phoneRegex.test(phone)) {
      showToast('Please enter a valid 11-digit phone number', 'warning');
      return;
    }
    
    console.log('Validation passed, creating account...');
    
    // Show loading state
    const signupBtn = document.getElementById('signupBtn');
    if (signupBtn) {
      signupBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Creating account...';
      signupBtn.disabled = true;
    }
    
    // Create user in Firebase Auth
    console.log('Creating user in Firebase Auth...');
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    console.log('User created successfully:', user.uid);
    
    // Save user data to Firestore
    console.log('Saving user data to Firestore...');
    const userData = {
      uid: user.uid,
      name: name,
      email: email,
      phone: phone,
      rollNo: rollNo,
      course: course,
      role: 'student',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isActive: true,
      profileCompleted: true
    };
    
    await setDoc(doc(db, 'users', user.uid), userData);
    console.log('User data saved to Firestore');
    
    // Show success message
    showToast('Account created successfully! Redirecting to dashboard...', 'success');
    
    // Redirect to dashboard
    setTimeout(() => {
      window.location.href = 'student-dashboard.html';
    }, 2000);
    
  } catch (error) {
    console.error('Signup error:', error);
    
    // Handle specific Firebase errors
    let errorMessage = 'Signup failed. Please try again.';
    
    switch(error.code) {
      case 'auth/email-already-in-use':
        errorMessage = 'This email is already registered. Please login instead.';
        // Switch to login tab
        setTimeout(() => {
          const loginTab = document.getElementById('login-tab');
          if (loginTab) loginTab.click();
        }, 3000);
        break;
      case 'auth/invalid-email':
        errorMessage = 'Invalid email address format.';
        break;
      case 'auth/operation-not-allowed':
        errorMessage = 'Email/password signup is disabled. Please contact support.';
        break;
      case 'auth/weak-password':
        errorMessage = 'Password is too weak. Please use a stronger password.';
        break;
      case 'auth/network-request-failed':
        errorMessage = 'Network error. Please check your internet connection.';
        break;
      default:
        errorMessage = error.message;
    }
    
    showToast(errorMessage, 'danger');
    
  } finally {
    // Reset button state
    const signupBtn = document.getElementById('signupBtn');
    if (signupBtn) {
      signupBtn.innerHTML = '<i class="fas fa-user-plus me-2"></i>Create Account';
      signupBtn.disabled = false;
    }
  }
};

// ==================== LOGIN FUNCTION ====================
window.handleLogin = async function(event) {
  event.preventDefault();
  
  try {
    const email = document.getElementById('loginEmail')?.value.trim();
    const password = document.getElementById('loginPassword')?.value;
    
    if (!email || !password) {
      showToast('Please enter email and password', 'warning');
      return;
    }
    
    // Show loading
    const loginBtn = document.getElementById('loginBtn');
    if (loginBtn) {
      loginBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Logging in...';
      loginBtn.disabled = true;
    }
    
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    // Get user data
    const userDoc = await getDoc(doc(db, 'users', user.uid));
    
    if (userDoc.exists()) {
      const userData = userDoc.data();
      showToast(`Welcome back, ${userData.name}!`, 'success');
      
      // Redirect based on role
      setTimeout(() => {
        if (userData.role === 'admin') {
          window.location.href = 'admin-dashboard.html';
        } else {
          window.location.href = 'student-dashboard.html';
        }
      }, 1500);
    } else {
      showToast('User data not found', 'danger');
    }
    
  } catch (error) {
    console.error('Login error:', error);
    
    let errorMessage = 'Login failed. Please try again.';
    
    switch(error.code) {
      case 'auth/user-not-found':
        errorMessage = 'No account found with this email. Please register first.';
        setTimeout(() => {
          const signupTab = document.getElementById('signup-tab');
          if (signupTab) signupTab.click();
        }, 3000);
        break;
      case 'auth/wrong-password':
        errorMessage = 'Incorrect password. Please try again.';
        break;
      case 'auth/invalid-email':
        errorMessage = 'Invalid email address.';
        break;
      case 'auth/user-disabled':
        errorMessage = 'This account has been disabled.';
        break;
      case 'auth/too-many-requests':
        errorMessage = 'Too many failed attempts. Please try again later.';
        break;
      default:
        errorMessage = error.message;
    }
    
    showToast(errorMessage, 'danger');
    
  } finally {
    // Reset button
    const loginBtn = document.getElementById('loginBtn');
    if (loginBtn) {
      loginBtn.innerHTML = '<i class="fas fa-sign-in-alt me-2"></i>Login';
      loginBtn.disabled = false;
    }
  }
};

// ==================== TOGGLE PASSWORD VISIBILITY ====================
window.togglePassword = function(inputId) {
  const input = document.getElementById(inputId);
  if (!input) return;
  
  const icon = event.currentTarget.querySelector('i');
  
  if (input.type === 'password') {
    input.type = 'text';
    if (icon) {
      icon.classList.remove('fa-eye');
      icon.classList.add('fa-eye-slash');
    }
  } else {
    input.type = 'password';
    if (icon) {
      icon.classList.remove('fa-eye-slash');
      icon.classList.add('fa-eye');
    }
  }
};

// ==================== CHECK PASSWORD STRENGTH ====================
window.checkPasswordStrength = function() {
  const password = document.getElementById('signupPassword');
  const strengthBar = document.getElementById('passwordStrength');
  
  if (!password || !strengthBar) return;
  
  const val = password.value;
  strengthBar.className = 'password-strength';
  
  if (val.length === 0) {
    strengthBar.style.width = '0';
    return;
  }
  
  // Check strength
  let strength = 0;
  
  if (val.length >= 8) strength += 1;
  if (val.match(/[a-z]+/)) strength += 1;
  if (val.match(/[A-Z]+/)) strength += 1;
  if (val.match(/[0-9]+/)) strength += 1;
  if (val.match(/[$@#&!]+/)) strength += 1;
  
  strengthBar.classList.remove('strength-weak', 'strength-medium', 'strength-strong');
  
  if (strength <= 2) {
    strengthBar.classList.add('strength-weak');
    strengthBar.style.width = '33%';
  } else if (strength <= 4) {
    strengthBar.classList.add('strength-medium');
    strengthBar.style.width = '66%';
  } else {
    strengthBar.classList.add('strength-strong');
    strengthBar.style.width = '100%';
  }
};

// ==================== SWITCH TO LOGIN TAB ====================
window.switchToLogin = function() {
  const loginTab = document.getElementById('login-tab');
  if (loginTab) loginTab.click();
};

// ==================== SHOW FORGOT PASSWORD ====================
window.showForgotPassword = function() {
  const email = document.getElementById('loginEmail')?.value;
  
  if (!email) {
    showToast('Please enter your email address first', 'warning');
    return;
  }
  
  sendPasswordResetEmail(auth, email)
    .then(() => {
      showToast('Password reset email sent! Check your inbox.', 'success');
    })
    .catch((error) => {
      let message = 'Error sending reset email';
      if (error.code === 'auth/user-not-found') {
        message = 'No account found with this email';
      }
      showToast(message, 'danger');
    });
};

// ==================== TOAST NOTIFICATION FUNCTION ====================
function showToast(message, type = 'success') {
  const toastContainer = document.getElementById('toastContainer');
  if (!toastContainer) {
    // Agar toast container nahi hai to alert show karo
    alert(message);
    return;
  }
  
  const toast = document.createElement('div');
  toast.className = `toast align-items-center text-white bg-${type} border-0 show`;
  toast.setAttribute('role', 'alert');
  
  let icon = 'fa-info-circle';
  if (type === 'success') icon = 'fa-check-circle';
  if (type === 'danger') icon = 'fa-exclamation-circle';
  if (type === 'warning') icon = 'fa-exclamation-triangle';
  
  toast.innerHTML = `
    <div class="d-flex">
      <div class="toast-body">
        <i class="fas ${icon} me-2"></i>
        ${message}
      </div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
    </div>
  `;
  
  toastContainer.appendChild(toast);
  
  // Auto remove after 5 seconds
  setTimeout(() => {
    if (toast.parentNode) {
      toast.remove();
    }
  }, 5000);
  
  console.log(`Toast (${type}): ${message}`);
}

// Make showToast available globally
window.showToast = showToast;

// ==================== LOGOUT FUNCTION ====================
window.logout = async function() {
  try {
    await signOut(auth);
    showToast('Logged out successfully', 'success');
    setTimeout(() => {
      window.location.href = 'index.html';
    }, 1500);
  } catch (error) {
    showToast('Error logging out: ' + error.message, 'danger');
  }
};

// ==================== INITIALIZE ON PAGE LOAD ====================
document.addEventListener('DOMContentLoaded', function() {
  console.log('Auth.js loaded successfully - Functions are now globally available');
  
  // Check password match on input
  const password = document.getElementById('signupPassword');
  const confirmPassword = document.getElementById('signupConfirmPassword');
  const matchMsg = document.getElementById('passwordMatchMsg');
  
  if (password && confirmPassword && matchMsg) {
    [password, confirmPassword].forEach(input => {
      input.addEventListener('keyup', function() {
        if (confirmPassword.value.length === 0) {
          matchMsg.innerHTML = '';
          return;
        }
        
        if (password.value === confirmPassword.value) {
          matchMsg.innerHTML = '<span class="text-success"><i class="fas fa-check me-1"></i>Passwords match</span>';
        } else {
          matchMsg.innerHTML = '<span class="text-danger"><i class="fas fa-times me-1"></i>Passwords do not match</span>';
        }
      });
    });
  }
  
  // Add password strength checker
  if (password) {
    password.addEventListener('keyup', window.checkPasswordStrength);
  }
});

// Log that functions are ready
console.log('Available global functions:', Object.keys(window).filter(key => 
  key.startsWith('handle') || 
  key === 'togglePassword' || 
  key === 'checkPasswordStrength' || 
  key === 'switchToLogin' || 
  key === 'showForgotPassword' || 
  key === 'logout'
));