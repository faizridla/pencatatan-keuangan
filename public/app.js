// 1. Cek Login & Tampilkan Nama User
const activeUser = localStorage.getItem('activeUser');

if (!activeUser) {
    window.location.href = 'login.html'; // Tendang ke halaman login jika belum login
} else {
    document.getElementById('namaUser').innerText = activeUser;
}

// 2. Fitur Logout
document.getElementById('btnLogout').addEventListener('click', () => {
    localStorage.removeItem('activeUser');
    window.location.href = 'login.html';
});

// Fungsi format angka ke Rupiah
const formatRupiah = (angka) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(angka);
};

// 3. Modifikasi loadData untuk mengirim nama username
async function loadData() {
    try {
        // Tambahkan ?username=nama_user ke URL
        const response = await fetch('/api/data?username=' + activeUser);
        const data = await response.json();
        
        const bodyTabel = document.getElementById('bodyTabel');
        bodyTabel.innerHTML = ''; 
        let totalPemasukan = 0, totalPengeluaran = 0;

        data.forEach(item => {
            const tr = document.createElement('tr');
            const nominal = parseFloat(item.nominal) || 0;

            if (item.tipe === 'Pemasukan') totalPemasukan += nominal;
            else if (item.tipe === 'Pengeluaran') totalPengeluaran += nominal;

            const tanggal = new Date(item.tanggal).toLocaleDateString('id-ID');

            tr.innerHTML = `
                ${tanggal}
                ${item.keterangan}
                ${formatRupiah(nominal)}
                
                    
                        ${item.tipe}
                    
                
            `;
            bodyTabel.appendChild(tr);
        });

        document.getElementById('teksPemasukan').innerText = formatRupiah(totalPemasukan);
        document.getElementById('teksPengeluaran').innerText = formatRupiah(totalPengeluaran);
        document.getElementById('teksSaldo').innerText = formatRupiah(totalPemasukan - totalPengeluaran);

    } catch (error) {
        console.error('Gagal mengambil data:', error);
    }
}

// Panggil pertama kali
loadData();

// 4. Modifikasi Submit Form untuk mengirim username juga
document.getElementById('formKeuangan').addEventListener('submit', async (e) => {
    e.preventDefault(); 
    const btnSubmit = document.getElementById('btnSubmit');
    const pesanEl = document.getElementById('pesan');
    btnSubmit.textContent = 'Menyimpan...'; btnSubmit.disabled = true;

    // Sisipkan activeUser ke dalam data yang akan dikirim
    const data = {
        username: activeUser, 
        tanggal: document.getElementById('tanggal').value,
        keterangan: document.getElementById('keterangan').value,
        nominal: document.getElementById('nominal').value,
        tipe: document.getElementById('tipe').value
    };

    try {
        const response = await fetch('/api/tambah', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await response.json();
        pesanEl.textContent = result.message;
        pesanEl.className = 'sukses'; pesanEl.style.display = 'block';

        document.getElementById('formKeuangan').reset();
        loadData(); // Refresh tabel

    } catch (error) {
        pesanEl.textContent = 'Gagal menyimpan data ke Excel.';
        pesanEl.className = 'gagal'; pesanEl.style.display = 'block';
    } finally {
        btnSubmit.textContent = 'Simpan Data'; btnSubmit.disabled = false;
        setTimeout(() => { pesanEl.style.display = 'none'; }, 3000);
    }
});