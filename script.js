// =================================================================================
// KONFIGURASI KEAMANAN
// =================================================================================
// Ganti tulisan di dalam tanda kutip ini dengan PIN/Password yang kamu mau!
const PASSWORD_KASIR = "admincheki123"; 

// GANTI DENGAN URL WEB APP APPS SCRIPT KAMU
const scriptURL = 'https://script.google.com/macros/s/AKfycbyq0a5uoGHu6OAldX7tZpMZ1ghxlLA9jQb8KokT3XtW09q2zuNPiIozMEbThrk_jIMx2Q/exec'; 

// =================================================================================
// KONFIGURASI MEMBER & HARGA (Lineup Baru: Format 3-3)
// =================================================================================
const catalog = [
    { id: 'devi', name: 'Devi', price: 35000, img: 'img/devi.jpg' },
    { id: 'caca', name: 'Caca', price: 35000, img: 'img/caca.jpg' },
    { id: 'tiara', name: 'Tiara', price: 35000, img: 'img/tiara.jpg' },
    { id: 'cassie', name: 'Cassie', price: 35000, img: 'img/cassie.jpg' },
    { id: 'jessie', name: 'Jessie', price: 35000, img: 'img/jessie.jpg' }, // Member Baru
    { id: 'allmember', name: 'All Member', price: 45000, img: 'img/group.jpg' } // Ubah nama file jika perlu
];

let cart = {};
let currentStock = parseInt(localStorage.getItem('activeStock')) || 0;

const formatRp = (num) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(num);

// Helper: Hitung total lembar cheki yang sedang ada di keranjang
function getTotalQtyInCart() {
    let totalQty = 0;
    catalog.forEach(item => {
        totalQty += (cart[item.id] || 0);
    });
    return totalQty;
}

// Helper: Perbarui tampilan angka sisa stok & warna peringatan
function updateStockDisplay() {
    const stockEl = document.getElementById('display-stock');
    const badgeEl = document.getElementById('stock-badge');
    if (stockEl) stockEl.innerText = currentStock;
    if (badgeEl) {
        if (currentStock <= 5) {
            badgeEl.classList.add('low-stock');
        } else {
            badgeEl.classList.remove('low-stock');
        }
    }
}

// Generate Card Member dengan Fredoka Font
const container = document.getElementById('member-container');
catalog.forEach(item => {
    cart[item.id] = 0; 
    const card = document.createElement('div');
    card.className = 'member-card';
    card.id = `card-${item.id}`;
    card.innerHTML = `
        <div class="checkmark">✓</div>
        <img src="${item.img}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/150/f0f0f0/999?text=${item.name}'">
        <div class="member-name ft-title">${item.name}</div>
        <div class="counter-box">
            <button type="button" class="counter-btn ft-title" onclick="updateQty('${item.id}', -1)">-</button>
            <span class="counter-val ft-title" id="qty-${item.id}">0</span>
            <button type="button" class="counter-btn ft-title" onclick="updateQty('${item.id}', 1)">+</button>
        </div>
    `;
    container.appendChild(card);
});

// === LOGIKA KASIR ===
function updateQty(id, change) {
    // Cek stok saat kasir menekan tombol (+)
    if (change > 0) {
        const currentCartQty = getTotalQtyInCart();
        if (currentStock <= 0) {
            alert("Stock Cheki sudah HABIS! Tidak dapat menerima order lagi.");
            return;
        }
        if (currentCartQty + change > currentStock) {
            alert(`Stock tidak cukup! Sisa stock saat ini: ${currentStock} lembar.`);
            return;
        }
    }

    if (cart[id] + change >= 0) {
        cart[id] += change;
        document.getElementById(`qty-${id}`).innerText = cart[id];
        
        const card = document.getElementById(`card-${id}`);
        if (cart[id] > 0) { card.classList.add('selected'); } 
        else { card.classList.remove('selected'); }

        renderSummary();
    }
}

function renderSummary() {
    const summaryContainer = document.getElementById('summary-items');
    const totalDisplay = document.getElementById('total-price');
    let html = '';
    let grandTotal = 0;
    let count = 0;

    catalog.forEach(item => {
        if (cart[item.id] > 0) {
            const sub = cart[item.id] * item.price;
            grandTotal += sub;
            count++;
            html += `
                <div class="summary-item ft-title">
                    <span>${item.name} (x${cart[item.id]})</span>
                    <span>${formatRp(sub)}</span>
                </div>
            `;
        }
    });

    if (count === 0) {
        summaryContainer.innerHTML = '<div class="empty-state ft-title">Belum ada member yang dipilih</div>';
    } else {
        summaryContainer.innerHTML = html;
    }
    
    totalDisplay.innerText = formatRp(grandTotal);
    document.getElementById('form-transaksi').dataset.total = grandTotal;
}

// === LOGIKA ROUTING (LOGIN -> SETUP -> KASIR) ===
window.onload = () => {
    // Cek apakah perangkat sudah pernah login
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    
    if (isLoggedIn === 'true') {
        // Jika sudah login, sembunyikan layar login
        document.getElementById('login-screen').style.display = 'none';
        
        // Cek apakah event sudah diset
        const savedEvent = localStorage.getItem('activeEvent');
        if (savedEvent) {
            showCashier(savedEvent);
        } else {
            // Jika belum ada event, munculkan setup event
            document.getElementById('setup-screen').style.display = 'block';
        }
    }
    // Jika belum login, biarkan login-screen tampil secara default
};

function loginKasir() {
    const inputPass = document.getElementById('input-password').value;
    
    if (inputPass === PASSWORD_KASIR) {
        // Tandai sebagai login di memori HP
        localStorage.setItem('isLoggedIn', 'true');
        
        // Sembunyikan layar login
        document.getElementById('login-screen').style.display = 'none';
        
        // Arahkan ke layar setup atau kasir
        const savedEvent = localStorage.getItem('activeEvent');
        if (savedEvent) {
            showCashier(savedEvent);
        } else {
            document.getElementById('setup-screen').style.display = 'block';
        }
    } else {
        alert("PIN / Password Salah!");
        document.getElementById('input-password').value = ''; // Kosongkan kolom
    }
}

function logoutKasir() {
    if (confirm("Yakin ingin keluar (logout) dari sistem kasir?")) {
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('activeEvent');
        localStorage.removeItem('activeStock');
        location.reload(); // Refresh akan mengembalikan ke layar login
    }
}

function startEvent() {
    const eventName = document.getElementById('input-event').value.trim();
    const stockInput = parseInt(document.getElementById('input-stock').value);

    if (!eventName) {
        alert("Nama event tidak boleh kosong!");
        return;
    }
    if (isNaN(stockInput) || stockInput < 1) {
        alert("Stock cheki harus diisi angka minimal 1!");
        return;
    }

    currentStock = stockInput;
    localStorage.setItem('activeEvent', eventName);
    localStorage.setItem('activeStock', currentStock);
    showCashier(eventName);
}

function showCashier(name) {
    document.getElementById('display-event').innerText = name;
    updateStockDisplay();
    document.getElementById('setup-screen').style.display = 'none';
    document.getElementById('cashier-screen').style.display = 'block';
}

function resetEvent() {
    if (confirm("Ganti sesi event? Data event & sisa stock saat ini akan direset dari layar kasir.")) {
        localStorage.removeItem('activeEvent');
        localStorage.removeItem('activeStock');
        location.reload(); 
    }
}

// === FORM SUBMIT KE GOOGLEAPPSCRIPT ===
document.getElementById('form-transaksi').addEventListener('submit', e => {
    e.preventDefault();
    const total = parseInt(e.target.dataset.total) || 0;
    const totalQtyOrdered = getTotalQtyInCart();

    if (total == 0) return alert("Pilih minimal 1 member!");
    if (totalQtyOrdered > currentStock) {
        return alert(`Stock tidak cukup! Sisa stock: ${currentStock} lembar.`);
    }

    const btn = document.getElementById('btn-submit');
    btn.innerText = "Mengirim...";
    btn.disabled = true;

    let rincianText = [];
    catalog.forEach(item => {
        if(cart[item.id] > 0) { rincianText.push(`${item.name} (x${cart[item.id]})`); }
    });

    const formData = new FormData(e.target);
    formData.append('nama_event', localStorage.getItem('activeEvent'));
    formData.append('rincian_order', rincianText.join(', '));
    formData.append('total_harga', total);

    fetch(scriptURL, { method: 'POST', body: formData })
    .then(response => {
        // Kurangi stock otomatis setelah order berhasil
        currentStock = Math.max(0, currentStock - totalQtyOrdered);
        localStorage.setItem('activeStock', currentStock);
        updateStockDisplay();

        document.getElementById('form-transaksi').reset();
        catalog.forEach(item => {
            cart[item.id] = 0;
            document.getElementById(`qty-${item.id}`).innerText = 0;
            document.getElementById(`card-${item.id}`).classList.remove('selected');
        });
        renderSummary();

        document.getElementById('cashier-screen').style.display = 'none';
        document.getElementById('success-screen').style.display = 'block';
        window.scrollTo(0, 0);

        btn.disabled = false;
        btn.innerText = "Proses Order";
    })
    .catch(error => {
        alert('Gagal! Periksa koneksi internet.');
        btn.disabled = false;
        btn.innerText = "Proses Order";
    });
});

// === FUNGSI KEMBALI DARI LAYAR SUKSES ===
function backToForm() {
    document.getElementById('success-screen').style.display = 'none';
    document.getElementById('cashier-screen').style.display = 'block';
    document.getElementById('customer').focus(); 
}
