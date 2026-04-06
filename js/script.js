let currentUser = JSON.parse(sessionStorage.getItem("user_aktif")) || null;

let db = JSON.parse(localStorage.getItem("fintech_db")) || {
    warga: [
        {id: "ID-001", kk: "350000000", nama: "Agus Supriadi", role: "Warga"},
        {id: "ID-002", kk: "320000000", nama: "Rafka Riandy", role: "Admin"},
        {id: "ID-003", kk: "310000000", nama: "Carvidya Nerlita", role: "Admin"},
        {id: "ID-004", kk: "390000000", nama: "M. Ghiyas N.S", role: "Admin"},
        {id: "ID-005", kk: "380000000", nama: "Siti Aminah", role: "Warga"},
        {id: "ID-006", kk: "370000000", nama: "Budi Santoso", role: "Warga"},
        {id: "ID-007", kk: "360000000", nama: "Dewi Lestari", role: "Warga"},
        {id: "ID-008", kk: "340000000", nama: "Eko Prasetyo", role: "Warga"},
        {id: "ID-009", kk: "330000000", nama: "Linda Wijaya", role: "Warga"},
        {id: "ID-010", kk: "400000000", nama: "Hendra Kurniawan", role: "Warga"}
    ],
    iuran: [],
    pengeluaran: []
};

window.onload = function() {
    initApp();
};

function initApp() {
    checkLoginStatus();
    renderAll();
    const tglElem = document.getElementById("tgl-sekarang");
    if(tglElem) tglElem.innerText = new Date().toLocaleDateString("id-ID");
}

function checkLoginStatus() {
    const overlay = document.getElementById("login-overlay");
    if (currentUser) {
        if (overlay) overlay.style.display = "none";
        updateProfileInfo();
        aturAksesTombol();
    } else {
        if (overlay) overlay.style.display = "flex";
    }
}

function prosesLogin() {
    const nIn = document.getElementById("login-nama").value.trim();
    const idIn = document.getElementById("login-id").value.trim();
    const user = db.warga.find(w => 
        w.nama.toLowerCase() === nIn.toLowerCase() && 
        w.id.toUpperCase() === idIn.toUpperCase()
    );
    if (user) {
        currentUser = user;
        sessionStorage.setItem("user_aktif", JSON.stringify(user));
        checkLoginStatus();
        alert("Selamat datang, " + user.nama + "!");
    } else {
        alert("Nama atau ID salah!");
    }
}

function logout() {
    if(confirm("Apakah anda ingin keluar?")) {
        sessionStorage.clear();
        currentUser = null;
        location.reload();
    }
}

function aturAksesTombol() {
    if (!currentUser) return;
    const isAdmin = currentUser.role.toLowerCase() === 'admin';
    
    const btnEdit = document.querySelectorAll('.btn-edit');
    const btnDel = document.querySelectorAll('#tbody-iuran .btn-delete, #tbody-warga .btn-delete');
    const btnTambahWarga = document.querySelector('#page-warga .btn-primary');
    const formLaporan = document.querySelector('#page-laporan .stats-grid');
    const btnLaporan = document.querySelector('#page-laporan .btn-primary');

    if (!isAdmin) {
        btnEdit.forEach(b => b.style.display = 'none');
        btnDel.forEach(b => b.style.display = 'none');
        if (btnTambahWarga) btnTambahWarga.style.display = 'none';
        if (formLaporan) formLaporan.style.display = 'none';
        if (btnLaporan) btnLaporan.style.display = 'none';
    } else {
        btnEdit.forEach(b => b.style.display = 'inline-block');
        btnDel.forEach(b => b.style.display = 'inline-block');
        if (btnTambahWarga) btnTambahWarga.style.display = 'flex';
        if (formLaporan) formLaporan.style.display = 'flex';
        if (btnLaporan) btnLaporan.style.display = 'flex';
    }
}

function showPage(pageId) {
    document.querySelectorAll('.tab-content').forEach(p => p.style.display = 'none');
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    const target = document.getElementById('page-' + pageId);
    if (target) target.style.display = 'block';
    
    if (pageId === 'pengaturan') updateProfileInfo();
    aturAksesTombol();
    
    if (event && event.currentTarget) {
        event.currentTarget.classList.add('active');
    }
}

function renderAll() {
    renderIuran();
    renderWarga();
    renderLaporan();
    updateStats();
    localStorage.setItem("fintech_db", JSON.stringify(db));
}

function updateStats() {
    let masuk = db.iuran.reduce((a, b) => a + Number(b.jumlah), 0);
    let keluar = db.pengeluaran.reduce((a, b) => a + Number(b.jumlah), 0);
    let kas = masuk - keluar;
    const kasElem = document.getElementById("kas-total");
    if(kasElem) kasElem.innerText = "Rp " + kas.toLocaleString('id-ID');
    if(document.getElementById("stat-kk")) document.getElementById("stat-kk").innerText = db.warga.length;
    if(document.getElementById("stat-lunas")) document.getElementById("stat-lunas").innerText = db.iuran.filter(i => i.status === "Lunas").length;
    if(document.getElementById("stat-belum")) document.getElementById("stat-belum").innerText = db.warga.length - db.iuran.filter(i => i.status === "Lunas").length;
}

function tambahDataIuran() {
    const id = prompt("Masukkan ID Anda:");
    const warga = db.warga.find(w => w.id === id);
    if (!warga) return alert("ID Tidak Ada!");
    const blnArr = ["januari", "februari", "maret", "april", "mei", "juni", "juli", "agustus", "september", "oktober", "november", "desember"];
    let blnIn = prompt("Bulan:");
    if (!blnIn || !blnArr.includes(blnIn.toLowerCase())) return alert("Bulan Salah!");
    const bln = blnIn.charAt(0).toUpperCase() + blnIn.slice(1).toLowerCase();
    let jmlIn = prompt("Jumlah (Angka):");
    if (!/^\d+$/.test(jmlIn)) return alert("Hanya Angka!");
    const jml = Number(jmlIn);
    const idx = db.iuran.findIndex(i => i.id === id && i.bulan === bln);
    if (idx !== -1) {
        db.iuran[idx].jumlah += jml;
        db.iuran[idx].status = db.iuran[idx].jumlah >= 50000 ? "Lunas" : "Belum Lunas";
    } else {
        db.iuran.push({ id: id, kk: warga.kk, nama: warga.nama, bulan: bln, jumlah: jml, status: (jml >= 50000 ? "Lunas" : "Belum Lunas") });
    }
    renderAll();
}

function renderIuran() {
    const tb = document.getElementById("tbody-iuran");
    if(!tb) return;
    tb.innerHTML = db.iuran.map((i, idx) => `
        <tr>
            <td>${i.kk}</td>
            <td>${i.nama} (${i.id})</td>
            <td>${i.bulan}</td>
            <td>Rp ${i.jumlah.toLocaleString('id-ID')}</td>
            <td class="status-${i.status.toLowerCase().replace(' ', '')}">${i.status}</td>
            <td><button class="btn-delete" onclick="hapusIuran(${idx})">Hapus</button></td>
        </tr>
    `).join('');
    aturAksesTombol();
}

function catatKeluar() {
    const ket = document.getElementById("ket-keluar").value;
    const jmlIn = document.getElementById("jml-keluar").value;
    if(ket && jmlIn) {
        db.pengeluaran.push({ tgl: new Date().toLocaleDateString("id-ID"), ket: ket, jumlah: Number(jmlIn) });
        document.getElementById("ket-keluar").value = "";
        document.getElementById("jml-keluar").value = "";
        renderAll();
    }
}

function renderLaporan() {
    const tb = document.getElementById("tbody-laporan-keluar");
    if(!tb) return;
    tb.innerHTML = db.pengeluaran.map(p => `<tr><td>${p.tgl}</td><td>${p.ket}</td><td>Rp ${p.jumlah.toLocaleString('id-ID')}</td></tr>`).join('');
}

function renderWarga() {
    const tb = document.getElementById("tbody-warga");
    if(!tb) return;
    tb.innerHTML = db.warga.map((w, idx) => `
        <tr>
            <td>${w.id}</td>
            <td>${w.kk}</td>
            <td>${w.nama}</td>
            <td><span class="badge ${w.role.toLowerCase()}">${w.role}</span></td>
            <td>
                <button class="btn-edit" onclick="editWarga(${idx})">Edit</button>
                <button class="btn-delete" onclick="hapusWarga(${idx})">Hapus</button>
            </td>
        </tr>
    `).join('');
    aturAksesTombol();
}

function hapusIuran(idx) { if(confirm("Hapus?")) { db.iuran.splice(idx, 1); renderAll(); } }
function editWarga(idx) { let n = prompt("Nama:", db.warga[idx].nama); if(n) { db.warga[idx].nama = n; renderAll(); } }
function hapusWarga(idx) { if(confirm("Hapus?")) { db.warga.splice(idx, 1); renderAll(); } }

function tambahWargaBaru() {
    const kk = prompt("Nomor KK:");
    const nama = prompt("Nama:");
    if (kk && nama) {
        const last = db.warga.reduce((max, w) => {
            const cur = parseInt(w.id.split('-')[1]);
            return cur > max ? cur : max;
        }, 0);
        const nid = "ID-" + String(last + 1).padStart(3, '0');
        db.warga.push({ id: nid, kk: kk, nama: nama, role: "Warga" });
        renderAll();
    }
}

function updateProfileInfo() {
    const pg = document.getElementById("page-pengaturan");
    if (currentUser && pg) {
        pg.innerHTML = `
            <section class="table-bar">
                <h2 class="section-title">Profil Saya</h2>
                <div class="card" style="max-width: 100%; flex-direction: row; justify-content: flex-start; text-align: left; padding: 30px;">
                    <div class="card-icon blue" style="width: 80px; height: 80px; font-size: 2rem;"><i class="fas fa-user-circle"></i></div>
                    <div style="margin-left: 25px;">
                        <h2 style="margin-bottom: 5px;">${currentUser.nama}</h2>
                        <p style="color: #64748b; margin-bottom: 15px;">ID Anggota: <strong>${currentUser.id}</strong></p>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                            <div><p style="font-size: 0.8rem; color: #94a3b8;">Nomor KK</p><p style="font-weight: 600;">${currentUser.kk}</p></div>
                            <div><p style="font-size: 0.8rem; color: #94a3b8;">Status Jabatan</p><p><span class="badge ${currentUser.role.toLowerCase()}">${currentUser.role}</span></p></div>
                        </div>
                        <button onclick="logout()" class="btn-delete" style="margin-top: 25px;">Keluar Sistem</button>
                    </div>
                </div>
            </section>`;
    }
}