const express = require('express');
const mysql = require('mysql2/promise'); // Menggunakan versi promise
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static('public'));

// Konfigurasi Koneksi Database MySQL
const db = mysql.createPool({
    host: 'localhost',
    user: 'root',      // Default user XAMPP
    password: '',      // Default password XAMPP kosong
    database: 'db_keuangan'
});

const bcrypt = require('bcrypt');

// Mengecek apakah database terkoneksi
db.getConnection()
    .then(() => console.log('Berhasil terhubung ke database MySQL!'))
    .catch((err) => console.error('Gagal koneksi database:', err));


// ==========================================
// ENDPOINT OTENTIKASI (LOGIN & REGISTER)
// ==========================================

// Register
app.post('/api/register', async (req, res) => {
    const { username, password } = req.body;
    
    try {
        const [rows] = await db.execute('SELECT * FROM users WHERE username = ?', [username]);
        if (rows.length > 0) {
            return res.status(400).json({ message: 'Username sudah digunakan!' });
        }

        // --- BAGIAN BCRYPT: Mengacak password ---
        const saltRounds = 10; // Tingkat kerumitan acakan (standar: 10)
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // Masukkan user baru ke tabel menggunakan password yang sudah diacak
        await db.execute('INSERT INTO users (username, password) VALUES (?, ?)', [username, hashedPassword]);
        
        res.json({ message: 'Registrasi berhasil! Silakan login.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
    }
});

// Login
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    
    try {
        // Cari user hanya berdasarkan username terlebih dahulu
        const [rows] = await db.execute('SELECT * FROM users WHERE username = ?', [username]);
        
        if (rows.length > 0) {
            const user = rows[0];
            
            // --- BAGIAN BCRYPT: Membandingkan password ---
            // Bandingkan password inputan dengan password acak di database
            const validPassword = await bcrypt.compare(password, user.password);
            
            if (validPassword) {
                res.json({ message: 'Login berhasil!', username: user.username });
            } else {
                res.status(400).json({ message: 'Password salah!' });
            }
        } else {
            res.status(400).json({ message: 'Username tidak ditemukan!' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
    }
});


// ==========================================
// ENDPOINT DATA KEUANGAN (CRUD)
// ==========================================

// Tambah Data Keuangan (Create)
app.post('/api/tambah', async (req, res) => {
    const { username, tanggal, keterangan, nominal, tipe } = req.body;
    
    try {
        const query = 'INSERT INTO transaksi (username, tanggal, keterangan, nominal, tipe) VALUES (?, ?, ?, ?, ?)';
        await db.execute(query, [username, tanggal, keterangan, nominal, tipe]);
        
        res.json({ message: 'Data berhasil disimpan ke Database!' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Gagal menyimpan data.' });
    }
});

// Ambil Data Keuangan (Read)
app.get('/api/data', async (req, res) => {
    const username = req.query.username;
    
    if (!username) {
        return res.json([]);
    }

    try {
        // Ambil data milik user tersebut dan urutkan dari yang terbaru
        const [rows] = await db.execute('SELECT * FROM transaksi WHERE username = ? ORDER BY tanggal DESC', [username]);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Gagal mengambil data.' });
    }
});

// Jalankan Server
app.listen(3000, () => {
    console.log('Server berjalan di http://localhost:3000');
});