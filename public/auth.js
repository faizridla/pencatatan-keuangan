let isLoginMode = true; // Default mode adalah Login

const formTitle = document.getElementById('formTitle');
const btnSubmit = document.getElementById('btnSubmit');
const toggleText = document.getElementById('toggleText');
const toggleBtn = document.getElementById('toggleBtn');
const pesanAuth = document.getElementById('pesanAuth');

// Fungsi untuk mengganti mode (Login <-> Register)
toggleBtn.addEventListener('click', () => {
    isLoginMode = !isLoginMode;
    formTitle.innerText = isLoginMode ? 'Login Pengguna' : 'Registrasi Akun Baru';
    btnSubmit.innerText = isLoginMode ? 'Masuk' : 'Daftar';
    toggleText.innerText = isLoginMode ? 'Belum punya akun?' : 'Sudah punya akun?';
    toggleBtn.innerText = isLoginMode ? 'Daftar di sini' : 'Login di sini';
    pesanAuth.style.display = 'none';
});

// Proses Submit Form
document.getElementById('authForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    const endpoint = isLoginMode ? '/api/login' : '/api/register';
    
    try {
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        
        const result = await response.json();
        
        pesanAuth.style.display = 'block';
        pesanAuth.innerText = result.message;
        pesanAuth.style.color = response.ok ? '#27ae60' : '#e74c3c';
        
        if (response.ok && isLoginMode) {
            // Jika login berhasil, simpan nama user di memori browser (localStorage)
            localStorage.setItem('activeUser', result.username);
            
            // Pindah ke halaman utama setelah 1 detik
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        } else if (response.ok && !isLoginMode) {
            // Jika register berhasil, kosongkan form agar siap login
            document.getElementById('authForm').reset();
        }
        
    } catch (error) {
        pesanAuth.style.display = 'block';
        pesanAuth.innerText = 'Terjadi kesalahan pada server.';
        pesanAuth.style.color = '#e74c3c';
    }
});