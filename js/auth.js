// auth.js - Authentication Service (Upgradeable to Firebase)

const Auth = {
    // Current simulated user
    isLoggedIn() {
        return localStorage.getItem('deltax_authenticated') === 'true';
    },

    getUser() {
        if(!this.isLoggedIn()) return null;
        return JSON.parse(localStorage.getItem('deltax_user'));
    },

    async login(email, password) {
        // Simulating Network Request (SaaS UI behavior)
        return new Promise((resolve) => {
            setTimeout(() => {
                if(email && password) {
                    localStorage.setItem('deltax_authenticated', 'true');
                    localStorage.setItem('deltax_user', JSON.stringify({ email: email, name: email.split('@')[0] }));
                    resolve({ success: true });
                } else {
                    resolve({ success: false, message: 'Invalid credentials. Please provide email and password.' });
                }
            }, 1200); // 1.2s delay for realism
        });
    },

    logout() {
        localStorage.removeItem('deltax_authenticated');
        localStorage.removeItem('deltax_user');
    }
};

document.addEventListener('DOMContentLoaded', () => {

    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const emailInput = document.getElementById('email').value;
            const passwordInput = document.getElementById('password').value;
            
            // UI State updates
            const submitBtn = document.getElementById('login-submit-btn');
            const btnText = document.querySelector('.btn-text');
            const spinner = document.getElementById('login-spinner');
            const errDiv = document.getElementById('auth-error');
            const successDiv = document.getElementById('auth-success');
            
            errDiv.style.display = 'none';
            btnText.style.display = 'none';
            spinner.style.display = 'block';
            submitBtn.style.pointerEvents = 'none';
            submitBtn.style.opacity = '0.8';

            const req = await Auth.login(emailInput, passwordInput);
            
            spinner.style.display = 'none';
            btnText.style.display = 'block';
            submitBtn.style.pointerEvents = 'auto';
            submitBtn.style.opacity = '1';

            if (req.success) {
                successDiv.style.display = 'block';
                const card = document.querySelector('.auth-card');
                card.style.transform = 'scale(0.95)';
                card.style.opacity = '0.5';
                
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 800);
            } else {
                if (errDiv) {
                    errDiv.style.display = 'block';
                    errDiv.innerText = req.message;
                }
            }
        });
    }
});
