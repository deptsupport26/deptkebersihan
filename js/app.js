const API_URL = "https://script.google.com/macros/s/AKfycbxY3vUvlyDXYrYwFT9x9J7d8_PcTgrXGNAJiat2XH3l1tqLWHq8Imn_SjiP6Ey1NAH3GQ/exec";
const APP_PIN = "KEBERSIHANOKT26";

let currentViewMode = 'list';
let currentCategory = 'Semua';
let currentTabStatus = 'BAWAAN';
let currentPage = 'inven';
let inventoryData = [];
let tugasData = [];
let savedPin = localStorage.getItem('appPin') || '';

// --- 1. INISIALISASI & LOGIN ---
document.addEventListener('DOMContentLoaded', () => {
    const icon = document.getElementById('themeIcon');
    if (document.documentElement.classList.contains('dark')) {
        if (icon) icon.className = 'fa-solid fa-sun text-yellow-400';
    } else {
        if (icon) icon.className = 'fa-solid fa-moon';
    }

    if (savedPin === APP_PIN) {
        loadData();
    } else {
        document.getElementById('pinModal').classList.remove('hidden');
    }
});

function unlockApp() {
    const val = document.getElementById('inputPin').value.trim().toUpperCase();
    if (val === APP_PIN) {
        savedPin = val;
        localStorage.setItem('appPin', savedPin);
        document.getElementById('pinModal').classList.add('hidden');
        loadData();
    } else {
        alert("Kata Sandi Salah! Silakan coba lagi.");
        document.getElementById('inputPin').value = '';
    }
}

async function apiRequest(payload) {
    payload.pin = savedPin;
    const res = await fetch(API_URL, { method: 'POST', body: JSON.stringify(payload) });
    const json = await res.json();
    if (json.status === 'error') throw new Error(json.message);
    return json;
}

// --- 2. PWA & PULL TO REFRESH ---
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').then(() => console.log("PWA Ready"));
}

function isAnyModalOpen() {
    const modalIds = ['pinModal', 'pinjamModal', 'addModal', 'editItemModal', 'addTugasModal', 'reportModal'];
    return modalIds.some(id => {
        const el = document.getElementById(id);
        return el && !el.classList.contains('hidden');
    });
}

let pullStartY = 0;
document.addEventListener('touchstart', e => {
    if (window.scrollY === 0 && !isAnyModalOpen()) {
        pullStartY = e.touches[0].clientY;
    }
}, { passive: true });

document.addEventListener('touchmove', e => {
    if (window.scrollY === 0 && pullStartY > 0 && !isAnyModalOpen()) {
        if (e.touches[0].clientY - pullStartY > 70) {
            const ptr = document.getElementById('ptr-indicator');
            if (ptr) ptr.classList.remove('-translate-y-full');
        }
    }
}, { passive: true });

document.addEventListener('touchend', e => {
    if (window.scrollY === 0 && pullStartY > 0 && !isAnyModalOpen()) {
        if (e.changedTouches[0].clientY - pullStartY > 80) {
            showToast("🔄 Menyinkronkan data terbaru...");
            if (currentPage === 'inven') loadData(true, true);
            else loadTugasData(true, true);
        }
        const ptr = document.getElementById('ptr-indicator');
        if (ptr) ptr.classList.add('-translate-y-full');
        pullStartY = 0;
    }
});

// --- 3. UTILITAS UI ---
function toggleDarkMode() {
    const html = document.documentElement;
    const icon = document.getElementById('themeIcon');
    if (html.classList.contains('dark')) {
        html.classList.remove('dark');
        if (icon) icon.className = 'fa-solid fa-moon';
        localStorage.setItem('theme', 'light');
    } else {
        html.classList.add('dark');
        if (icon) icon.className = 'fa-solid fa-sun text-yellow-400';
        localStorage.setItem('theme', 'dark');
    }
}

function getItemIcon(itemName) {
    const name = String(itemName || '').toLowerCase();
    if (name.includes('sapu')) return '<i class="fa-solid fa-broom text-amber-600 text-xl"></i>';
    if (name.includes('wiper') || name.includes('kanebo') || name.includes('lap') || name.includes('pel') || name.includes('spons')) return '<i class="fa-solid fa-mitten text-emerald-500 text-xl"></i>';
    if (name.includes('sabun') || name.includes('hand soap') || name.includes('sunlight') || name.includes('sos') || name.includes('wipol') || name.includes('karbol') || name.includes('porstex') || name.includes('soklin')) return '<i class="fa-solid fa-pump-soap text-pink-500 text-xl"></i>';
    if (name.includes('plastik') || name.includes('kresek') || name.includes('sampah') || name.includes('engkrak') || name.includes('pengki')) return '<i class="fa-solid fa-trash-can text-slate-500 text-xl"></i>';
    if (name.includes('tissu') || name.includes('tisu')) return '<i class="fa-solid fa-scroll text-slate-400 text-xl"></i>';
    if (name.includes('semprot') || name.includes('cling') || name.includes('stella') || name.includes('hit') || name.includes('spray')) return '<i class="fa-solid fa-spray-can text-indigo-500 text-xl"></i>';
    if (name.includes('sarung tangan')) return '<i class="fa-solid fa-hand text-yellow-500 text-xl"></i>';
    if (name.includes('ember') || name.includes('gayung')) return '<i class="fa-solid fa-bucket text-blue-500 text-xl"></i>';
    if (name.includes('rompi') || name.includes('safetybelt')) return '<i class="fa-solid fa-shirt text-orange-500 text-xl"></i>';
    if (name.includes('masker')) return '<i class="fa-solid fa-mask text-teal-500 text-xl"></i>';
    if (name.includes('sikat')) return '<i class="fa-solid fa-brush text-rose-400 text-xl"></i>';
    if (name.includes('kabel') || name.includes('amplas')) return '<i class="fa-solid fa-screwdriver-wrench text-slate-600 text-xl"></i>';
    return '<i class="fa-solid fa-box-open text-slate-400 text-xl"></i>';
}

function escapeQuote(str) {
    return String(str || '').replace(/'/g, "\\'").replace(/"/g, '&quot;');
}

function showToast(msg) {
    const t = document.getElementById('toast');
    document.getElementById('toastMsg').innerText = msg;
    t.style.transform = 'translateY(0)';
    setTimeout(() => { t.style.transform = 'translateY(-150%)'; }, 3000);
}

function reportBug() {
    window.location.href = "mailto:developer@my.id?subject=Laporan Bug Web Kebersihan";
}

// --- NAVIGASI HALAMAN BAWAH ---
function switchPage(page) {
    currentPage = page;
    const pInven = document.getElementById('pageInven');
    const pTugas = document.getElementById('pageTugas');
    const nInven = document.getElementById('navInven');
    const nTugas = document.getElementById('navTugas');

    if (page === 'inven') {
        pInven.style.display = 'block';
        pTugas.style.display = 'none';
        nInven.className = "flex flex-col items-center gap-1 text-emerald-600 transition-colors w-20";
        nTugas.className = "flex flex-col items-center gap-1 text-slate-400 dark:text-slate-500 transition-colors w-20";
        document.getElementById('headerTitle').innerText = "Dept. Kebersihan";
        loadData();
    } else {
        pInven.style.display = 'none';
        pTugas.style.display = 'block';
        nTugas.className = "flex flex-col items-center gap-1 text-indigo-600 transition-colors w-20";
        nInven.className = "flex flex-col items-center gap-1 text-slate-400 dark:text-slate-500 transition-colors w-20";
        document.getElementById('headerTitle').innerText = "Tugas Lapangan";
        loadTugasData();
    }
}

// ============================================
// MODUL 1: INVENTARIS
// ============================================
function setTabStatus(status) {
    currentTabStatus = status;
    renderData();
}

async function loadData(isSilent = false, showDoneToast = false) {
    if (currentPage !== 'inven') return;
    const loadingEl = document.getElementById('loading');
    const cachedData = localStorage.getItem('invenDataCache');

    if (cachedData && !isSilent) {
        inventoryData = JSON.parse(cachedData);
        loadingEl.style.display = 'none';
        renderData();
    } else if (!isSilent) {
        loadingEl.style.display = 'flex';
        document.getElementById('content').innerHTML = '';
    }

    try {
        const invRes = await fetch(API_URL + "?type=inventaris");
        const invJson = await invRes.json();
        inventoryData = invJson.data || [];
        localStorage.setItem('invenDataCache', JSON.stringify(inventoryData));
        loadingEl.style.display = 'none';
        renderData();
        if (showDoneToast) showToast("✓ Data gudang terbaru dimuat");
    } catch (err) {
        if (!isSilent && !cachedData) {
            loadingEl.innerHTML = `
                <div class="text-center py-10 px-6 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
                    <div class="w-14 h-14 bg-red-50 dark:bg-red-900/30 text-red-500 rounded-full flex items-center justify-center mx-auto mb-3"><i class="fa-solid fa-triangle-exclamation text-xl"></i></div>
                    <p class="text-slate-800 dark:text-white font-bold mb-1">Gagal Terhubung</p>
                    <button onclick="loadData()" class="mt-2 bg-slate-800 text-white px-5 py-2.5 rounded-xl text-xs font-bold">Muat Ulang</button>
                </div>`;
        } else if (showDoneToast) {
            showToast("❌ Gagal menyinkronkan data");
        }
    }
}

function setViewMode(mode) {
    currentViewMode = mode;
    const gridBtn = document.getElementById('btnGridView');
    const listBtn = document.getElementById('btnListView');

    if (mode === 'grid') {
        gridBtn.className = "w-10 h-10 flex items-center justify-center rounded-lg text-sm font-bold bg-white dark:bg-slate-700 text-emerald-600 shadow-sm transition-all";
        listBtn.className = "w-10 h-10 flex items-center justify-center rounded-lg text-sm font-bold text-slate-400 hover:text-slate-600 transition-all";
    } else {
        listBtn.className = "w-10 h-10 flex items-center justify-center rounded-lg text-sm font-bold bg-white dark:bg-slate-700 text-emerald-600 shadow-sm transition-all";
        gridBtn.className = "w-10 h-10 flex items-center justify-center rounded-lg text-sm font-bold text-slate-400 hover:text-slate-600 transition-all";
    }
    renderData();
}

function setCategory(category, el) {
    currentCategory = category;
    document.querySelectorAll('.cat-chip').forEach(chip => {
        chip.className = "cat-chip px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap bg-white text-slate-500 border border-slate-200 dark:bg-slate-800 transition-all";
    });
    el.className = "cat-chip cat-active px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap bg-emerald-600 text-white shadow-sm shadow-emerald-200 transition-all";
    renderData();
}

function renderData() {
    const keyword = document.getElementById('search').value.toLowerCase();
    const content = document.getElementById('content');
    content.innerHTML = '';
    if (inventoryData.length === 0) return;

    const tabMenu = `
    <div class="flex bg-slate-100 dark:bg-slate-800 rounded-xl p-1 mb-4 shadow-inner text-sm font-bold">
        <button onclick="setTabStatus('BAWAAN')" class="flex-1 py-2 rounded-lg transition-all ${currentTabStatus === 'BAWAAN' ? 'bg-white dark:bg-slate-700 text-emerald-600 shadow' : 'text-slate-400'}"><i class="fa-solid fa-truck-fast mr-1"></i> Akan Dibawa</button>
        <button onclick="setTabStatus('SEMUA')" class="flex-1 py-2 rounded-lg transition-all ${currentTabStatus === 'SEMUA' ? 'bg-white dark:bg-slate-700 text-emerald-600 shadow' : 'text-slate-400'}"><i class="fa-solid fa-warehouse mr-1"></i> Inven Master</button>
    </div>`;

    content.innerHTML = tabMenu;
    const wrapper = document.createElement('div');
    wrapper.className = currentViewMode === 'grid' ? "grid grid-cols-1 sm:grid-cols-2 gap-4" : "space-y-3";
    content.appendChild(wrapper);

    inventoryData.forEach(item => {
        const values = Object.values(item).join(' ').toLowerCase();
        if (!values.includes(keyword)) return;
        if (currentCategory !== 'Semua' && item.Kategori !== currentCategory) return;

        const isBawaan = item.Dibawa_Ke_Gedung === 'YA' || item.Dibawa_Ke_Gedung === true || String(item.Dibawa_Ke_Gedung).toUpperCase() === 'YA';
        if (currentTabStatus === 'BAWAAN' && !isBawaan) return;

        const sisa = Number(item.Sisa_Stok) || 0;
        const total = Number(item.Total_Stok) || 0;
        const dipakai = Number(item.Sedang_Dipakai) || 0;
        const dipinjamOlehRaw = item.Dipinjam_Oleh || '';
        const safeName = escapeQuote(item.Nama_Barang);
        const safeUnit = escapeQuote(item.Satuan || '');
        let infoPeminjam = '';

        if (dipinjamOlehRaw) {
            let logHTML = '';
            const logs = dipinjamOlehRaw.split(';').map(l => l.trim()).filter(l => l);
            logs.forEach(log => {
                const isKembali = log.includes("Kembali");
                const iconStatus = isKembali ? '<i class="fa-solid fa-box-archive text-emerald-500"></i>' : '<i class="fa-solid fa-hand-holding-hand text-orange-500"></i>';
                const colorStatus = isKembali ? 'text-emerald-700 dark:text-emerald-400' : 'text-orange-700 dark:text-orange-400';
                logHTML += `<div class="text-[10px] ${colorStatus} font-medium flex items-start gap-1.5 mb-1.5 last:mb-0 border-b border-slate-200/50 dark:border-slate-700/50 pb-1 last:border-0 last:pb-0"><div class="mt-0.5">${iconStatus}</div><div>${log}</div></div>`;
            });
            infoPeminjam = `
            <div class="mt-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-lg p-2.5">
                <div class="flex justify-between items-center mb-2">
                    <span class="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Log Histori</span>
                    <button onclick="clearHistory('${item.ID_Barang}', '${safeName}')" class="text-[9px] font-bold text-rose-500 bg-rose-50 dark:bg-rose-500/10 px-2 py-1 rounded"><i class="fa-solid fa-eraser"></i> Bersihkan</button>
                </div>
                ${logHTML}
            </div>`;
        }

        const itemIcon = getItemIcon(item.Nama_Barang);
        const badgeDipakai = dipakai > 0 ? `<span class="text-[10px] font-bold text-rose-500 bg-rose-50 dark:bg-rose-500/10 px-2 py-0.5 rounded-md ml-2">Dipinjam: ${dipakai}</span>` : '';
        const locBox = item.Lokasi_Box ? `<span class="ml-2 text-indigo-500 dark:text-indigo-400"><i class="fa-solid fa-box-open"></i> ${item.Lokasi_Box}</span>` : '';
        const locHTML = `<span class="text-[10px] text-slate-500 font-bold flex items-center flex-wrap bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-md"><i class="fa-solid fa-location-dot text-emerald-500 mr-1.5"></i> ${item.Lokasi_Simpan || 'Gudang'} ${locBox}</span>`;

        if (currentViewMode === 'grid') {
            wrapper.innerHTML += `
            <div class="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm relative group dark:bg-[#1e293b]">
              <div class="absolute top-0 right-0 w-1.5 h-full ${sisa > 0 ? 'bg-emerald-400' : 'bg-rose-400'} rounded-r-2xl"></div>
              <div>
                <div class="flex justify-between items-center gap-2 mb-3">
                  ${locHTML}
                  <div class="flex items-center gap-2 shrink-0">
                    <span class="text-[10px] font-black text-slate-300 dark:text-slate-600 uppercase">${item.Kategori}</span>
                    <button onclick="openEditItemModal('${item.ID_Barang}')" class="w-6 h-6 flex items-center justify-center bg-amber-50 dark:bg-amber-500/10 text-amber-500 rounded"><i class="fa-solid fa-pen"></i></button>
                  </div>
                </div>
                <div class="flex gap-3 items-start mb-2">
                   <div class="w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-center shrink-0 border border-slate-100 dark:border-slate-700">${itemIcon}</div>
                   <div>
                      <h4 class="font-extrabold text-slate-800 text-sm mb-1">${item.Nama_Barang}</h4>
                      <div class="flex items-center flex-wrap mt-1">
                        <span class="text-xl font-black ${sisa > 0 ? 'text-emerald-500' : 'text-rose-500'}">${sisa}</span>
                        <span class="text-sm font-bold text-slate-400 mx-1.5">/</span>
                        <span class="text-sm font-bold text-slate-500">${total}</span>
                        <span class="text-[11px] font-bold text-slate-400 ml-1.5">${item.Satuan || ''}</span>
                        ${badgeDipakai}
                      </div>
                   </div>
                </div>
                ${infoPeminjam}
              </div>
              <div class="flex gap-2 pt-3 mt-3 border-t border-slate-50 dark:border-slate-700/50">
                <button onclick="openPinjamModal('${item.ID_Barang}', '${safeName}', 1, '${safeUnit}')" class="flex-1 bg-rose-50 dark:bg-rose-500/10 text-rose-600 py-2 rounded-xl font-bold text-[11px] hover:bg-rose-100 transition-colors"><i class="fa-solid fa-minus mr-1"></i> Pakai</button>
                <button onclick="openPinjamModal('${item.ID_Barang}', '${safeName}', -1, '${safeUnit}')" class="flex-1 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 py-2 rounded-xl font-bold text-[11px] hover:bg-emerald-100 transition-colors"><i class="fa-solid fa-plus mr-1"></i> Kembali</button>
              </div>
            </div>`;
        } else {
            wrapper.innerHTML += `
            <div class="relative w-full rounded-2xl mb-1 overflow-hidden bg-slate-100 dark:bg-slate-800">
               <div class="absolute inset-y-0 left-0 w-1/2 flex items-center pl-5 text-emerald-600 font-black"><i class="fa-solid fa-plus mr-2"></i> KEMBALI</div>
               <div class="absolute inset-y-0 right-0 w-1/2 flex justify-end items-center pr-5 text-rose-600 font-black">PAKAI <i class="fa-solid fa-minus ml-2"></i></div>
               <div class="swipe-card relative z-10 w-full bg-white dark:bg-[#1e293b] p-3 shadow-sm flex flex-col gap-2 rounded-2xl border border-slate-100 dark:border-slate-700" data-id="${item.ID_Barang}" data-name="${safeName}" data-unit="${safeUnit}">
                  <div class="absolute top-0 left-0 h-full w-1.5 ${sisa > 0 ? 'bg-emerald-400' : 'bg-rose-400'} rounded-l-2xl"></div>
                  <div class="flex items-center gap-3">
                     <div class="w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-center shrink-0 ml-1">${itemIcon}</div>
                     <div class="flex-1 min-w-0">
                       <div class="flex justify-between items-center gap-2 mb-0.5">
                         ${locHTML}
                         <button onclick="openEditItemModal('${item.ID_Barang}')" class="text-amber-500 text-xs px-2 py-0.5 bg-amber-50 dark:bg-amber-500/10 rounded shrink-0"><i class="fa-solid fa-pen"></i></button>
                       </div>
                       <h4 class="font-bold text-slate-800 text-sm truncate mb-0.5">${item.Nama_Barang}</h4>
                       <div class="flex items-center flex-wrap mt-1">
                         <span class="text-base font-black ${sisa > 0 ? 'text-emerald-500' : 'text-rose-500'}">${sisa}</span>
                         <span class="text-xs font-bold text-slate-400 mx-1">/</span>
                         <span class="text-xs font-bold text-slate-500">${total}</span>
                         <span class="text-[10px] font-bold text-slate-400 ml-1.5">${item.Satuan || ''}</span>
                         ${badgeDipakai}
                       </div>
                     </div>
                  </div>
                  ${infoPeminjam ? `<div class="ml-16 mr-2 border-t border-slate-50 dark:border-slate-700 pt-2">${infoPeminjam}</div>` : ''}
               </div>
            </div>`;
        }
    });

    if (currentViewMode === 'list') initSwipeCards();
}

function initSwipeCards() {
    document.querySelectorAll('.swipe-card').forEach(card => {
        let startX = 0;
        let isSwiping = false;
        card.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            isSwiping = true;
            card.style.transition = 'none';
        }, { passive: true });

        card.addEventListener('touchmove', (e) => {
            if (!isSwiping) return;
            const diffX = e.touches[0].clientX - startX;
            if (Math.abs(diffX) > 15) card.style.transform = `translateX(${diffX}px)`;
        }, { passive: true });

        card.addEventListener('touchend', (e) => {
            isSwiping = false;
            card.style.transition = 'transform 0.3s ease-out';
            const diffX = e.changedTouches[0].clientX - startX;
            if (diffX > 90) {
                card.style.transform = `translateX(120px)`;
                setTimeout(() => {
                    card.style.transform = `translateX(0)`;
                    openPinjamModal(card.dataset.id, card.dataset.name, -1, card.dataset.unit);
                }, 200);
            } else if (diffX < -90) {
                card.style.transform = `translateX(-120px)`;
                setTimeout(() => {
                    card.style.transform = `translateX(0)`;
                    openPinjamModal(card.dataset.id, card.dataset.name, 1, card.dataset.unit);
                }, 200);
            } else {
                card.style.transform = `translateX(0)`;
            }
        });
    });
}

// --- MODAL PINJAM / KEMBALI ---
function openPinjamModal(id, namaBarang, aksi, satuan) {
    document.getElementById('pinjamItemId').value = id;
    document.getElementById('pinjamAksi').value = aksi;
    document.getElementById('pinjamSatuan').innerText = satuan || 'pcs';
    document.getElementById('pinjamQty').value = '';
    document.getElementById('pinjamNamaInput').value = '';

    const title = document.getElementById('pinjamTitle');
    const icon = document.getElementById('pinjamIcon');
    const desc = document.getElementById('pinjamDesc');
    const btn = document.getElementById('pinjamSubmitBtn');

    if (aksi === 1) {
        title.innerText = "Pakai Barang";
        icon.className = "w-12 h-12 rounded-2xl flex items-center justify-center mb-3 bg-rose-100 text-rose-500 text-xl";
        icon.innerHTML = '<i class="fa-solid fa-hand-holding-hand"></i>';
        desc.innerHTML = `Barang: <strong class="text-slate-800 dark:text-white">${namaBarang}</strong>. Berapa jumlah yang dipakai?`;
        btn.className = "w-full text-white font-bold py-3.5 rounded-xl text-sm shadow-lg active:scale-95 bg-rose-500 hover:bg-rose-600 transition-all";
        btn.innerText = "Konfirmasi Pakai";
    } else {
        title.innerText = "Kembalikan Barang";
        icon.className = "w-12 h-12 rounded-2xl flex items-center justify-center mb-3 bg-emerald-100 text-emerald-500 text-xl";
        icon.innerHTML = '<i class="fa-solid fa-box-archive"></i>';
        desc.innerHTML = `Barang: <strong class="text-slate-800 dark:text-white">${namaBarang}</strong>. Berapa jumlah yang dikembalikan?`;
        btn.className = "w-full text-white font-bold py-3.5 rounded-xl text-sm shadow-lg active:scale-95 bg-emerald-500 hover:bg-emerald-600 transition-all";
        btn.innerText = "Konfirmasi Kembali";
    }
    document.getElementById('pinjamModal').classList.remove('hidden');
}

function closePinjamModal() {
    document.getElementById('pinjamModal').classList.add('hidden');
}

async function submitPinjam(event) {
    if (event) event.preventDefault();
    const id = document.getElementById('pinjamItemId').value;
    const aksi = Number(document.getElementById('pinjamAksi').value);
    const qtyInput = parseFloat(document.getElementById('pinjamQty').value);
    const namaKru = document.getElementById('pinjamNamaInput').value;

    if (isNaN(qtyInput) || qtyInput <= 0 || !namaKru || !namaKru.trim()) {
        showToast("Data Kru / Jumlah tidak valid!");
        return;
    }

    closePinjamModal();
    const itemIndex = inventoryData.findIndex(i => i.ID_Barang === id);
    if (itemIndex > -1) {
        inventoryData[itemIndex].Sedang_Dipakai = Math.max(0, Number(inventoryData[itemIndex].Sedang_Dipakai) + (aksi * qtyInput));
        inventoryData[itemIndex].Sisa_Stok = Number(inventoryData[itemIndex].Total_Stok) - inventoryData[itemIndex].Sedang_Dipakai;
        localStorage.setItem('invenDataCache', JSON.stringify(inventoryData));
        renderData();
        showToast("✓ Memproses di background...");
    }

    try {
        await apiRequest({ action: 'adjust_stock', id: id, change: aksi * qtyInput, nama: namaKru.trim() });
        loadData(true);
    } catch (e) {
        if (e && e.message === 'PIN_SALAH') {
            localStorage.removeItem('appPin');
            location.reload();
        } else {
            showToast("❌ Gagal mengirim, menyinkronkan ulang...");
            loadData(true);
        }
    }
}

async function clearHistory(id, namaBarang) {
    if (!confirm(`Hapus histori peminjaman untuk ${namaBarang}?`)) return;
    try {
        await apiRequest({ action: 'clear_history', id: id });
        showToast("Histori dibersihkan!");
        loadData(true);
    } catch (e) {
        if (e && e.message === 'PIN_SALAH') {
            localStorage.removeItem('appPin');
            location.reload();
        } else {
            showToast("Gagal membersihkan histori.");
        }
    }
}

// --- MODAL TAMBAH & EDIT BARANG ---
function openAddModal() {
    const btn = document.getElementById('submitBtn');
    btn.disabled = false;
    btn.innerText = "Simpan Data";
    document.getElementById('addModal').classList.remove('hidden');
}

function closeAddModal() {
    document.getElementById('addModal').classList.add('hidden');
}

async function submitNewItem(event) {
    event.preventDefault();
    const btn = document.getElementById('submitBtn');
    btn.innerText = "Memproses...";
    btn.disabled = true;

    const newItem = {
        Nama_Barang: document.getElementById('newName').value,
        Kategori: document.getElementById('newCategory').value,
        Lokasi_Simpan: document.getElementById('newLocation').value,
        Lokasi_Box: document.getElementById('newLokasiBox').value,
        Total_Stok: document.getElementById('newTotal').value,
        Satuan: document.getElementById('newUnit').value,
        Keterangan: document.getElementById('newDesc').value,
        Dibawa_Ke_Gedung: document.getElementById('newBawaKeGedung').value
    };

    try {
        await apiRequest({ action: 'create_item', item: newItem });
        closeAddModal();
        document.getElementById('addItemForm').reset();
        showToast("Barang ditambah!");
        loadData(true);
    } catch (e) {
        if (e && e.message === 'PIN_SALAH') {
            localStorage.removeItem('appPin');
            location.reload();
        } else {
            showToast("Gagal menyimpan.");
        }
    } finally {
        btn.disabled = false;
        btn.innerText = "Simpan Data";
    }
}

function openEditItemModal(id) {
    const item = inventoryData.find(i => i.ID_Barang === id);
    if (!item) return;

    const btn = document.getElementById('submitEditBtn');
    btn.disabled = false;
    btn.innerText = "Update Data";

    document.getElementById('editId').value = item.ID_Barang;
    document.getElementById('editName').value = item.Nama_Barang;
    document.getElementById('editCategory').value = item.Kategori;
    document.getElementById('editLocation').value = item.Lokasi_Simpan || '';
    document.getElementById('editLokasiBox').value = item.Lokasi_Box || '';
    document.getElementById('editBawaKeGedung').value = item.Dibawa_Ke_Gedung || 'YA';
    document.getElementById('editTotal').value = item.Total_Stok;
    document.getElementById('editUnit').value = item.Satuan;
    document.getElementById('editDesc').value = item.Keterangan || '';

    let extraBtns = document.getElementById('extraEditButtons');
    if (!extraBtns) {
        extraBtns = document.createElement('div');
        extraBtns.id = 'extraEditButtons';
        extraBtns.className = "flex gap-2 mt-4 pt-4 border-t border-slate-100 dark:border-slate-700";
        document.getElementById('editItemForm').appendChild(extraBtns);
    }
    extraBtns.innerHTML = `<button type="button" onclick="hapusBarang('${id}')" class="w-full bg-red-50 hover:bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400 font-bold py-3 rounded-xl text-sm transition-colors"><i class="fa-solid fa-trash mr-1"></i> Hapus Barang Ini</button>`;

    document.getElementById('editItemModal').classList.remove('hidden');
}

function closeEditItemModal() {
    document.getElementById('editItemModal').classList.add('hidden');
}

async function submitEditItem(event) {
    event.preventDefault();
    const btn = document.getElementById('submitEditBtn');
    btn.innerText = "Menyimpan...";
    btn.disabled = true;

    const editedItem = {
        Nama_Barang: document.getElementById('editName').value,
        Kategori: document.getElementById('editCategory').value,
        Lokasi_Simpan: document.getElementById('editLocation').value,
        Lokasi_Box: document.getElementById('editLokasiBox').value,
        Total_Stok: document.getElementById('editTotal').value,
        Satuan: document.getElementById('editUnit').value,
        Keterangan: document.getElementById('editDesc').value,
        Dibawa_Ke_Gedung: document.getElementById('editBawaKeGedung').value
    };

    try {
        await apiRequest({ action: 'edit_item', id: document.getElementById('editId').value, item: editedItem });
        closeEditItemModal();
        showToast("Perubahan disimpan!");
        loadData(true);
    } catch (e) {
        if (e && e.message === 'PIN_SALAH') {
            localStorage.removeItem('appPin');
            location.reload();
        } else {
            showToast("Gagal mengedit barang.");
        }
    } finally {
        btn.disabled = false;
        btn.innerText = "Update Data";
    }
}

async function hapusBarang(id) {
    if (!confirm("⚠️ YAKIN HAPUS BARANG INI DARI DATABASE?")) return;
    closeEditItemModal();
    showToast("🗑️ Menghapus...");
    try {
        await apiRequest({ action: 'delete_item', id: id });
        loadData(true);
    } catch (e) {
        showToast("Gagal menghapus barang.");
    }
}

// ============================================
// MODUL 2: TUGAS / CHECKLIST LAPANGAN
// ============================================
function openAddTugasModal() {
    const btn = document.getElementById('submitTugasBtn');
    btn.disabled = false;
    btn.innerText = "Simpan Tugas Pra-Acara";
    document.getElementById('addTugasModal').classList.remove('hidden');
}

function closeAddTugasModal() {
    document.getElementById('addTugasModal').classList.add('hidden');
}

async function loadTugasData(isSilent = false, showDoneToast = false) {
    const cachedTugas = localStorage.getItem('tugasDataCache');
    if (cachedTugas && !isSilent) {
        tugasData = JSON.parse(cachedTugas);
        renderTugas();
    } else if (!isSilent) {
        document.getElementById('tugasContent').innerHTML = `<div class="text-center py-10 text-slate-400 text-sm animate-pulse">Mengambil data tugas...</div>`;
    }

    try {
        const res = await fetch(API_URL + "?type=relawan");
        const json = await res.json();
        tugasData = json.data || [];
        localStorage.setItem('tugasDataCache', JSON.stringify(tugasData));
        renderTugas();
        if (showDoneToast) showToast("✓ Daftar tugas terbaru dimuat");
    } catch (e) {
        if (!isSilent && !cachedTugas) {
            document.getElementById('tugasContent').innerHTML = `<div class="text-center py-10 text-red-500 font-bold">Gagal memuat tugas.</div>`;
        } else if (showDoneToast) {
            showToast("❌ Gagal menyinkronkan tugas");
        }
    }
}

function renderTugas() {
    const content = document.getElementById('tugasContent');
    content.innerHTML = '';
    if (tugasData.length === 0) {
        content.innerHTML = `<div class="bg-white dark:bg-[#1e293b] p-6 rounded-2xl text-center shadow-sm border border-slate-100 dark:border-slate-700 text-slate-400"><i class="fa-solid fa-mug-hot text-3xl mb-3"></i><p class="text-sm">Belum ada daftar tugas.</p></div>`;
        return;
    }

    tugasData.forEach(tgs => {
        const isSelesai = tgs.Status === 'SELESAI';
        const bgCard = isSelesai ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800' : 'bg-white border-slate-100 dark:bg-[#1e293b] dark:border-slate-700';
        const colorTitle = isSelesai ? 'text-emerald-700 dark:text-emerald-400 line-through' : 'text-slate-800 dark:text-white';
        const iconCheck = isSelesai ? '<i class="fa-solid fa-circle-check text-emerald-500 text-3xl"></i>' : '<i class="fa-regular fa-circle text-slate-300 dark:text-slate-600 text-3xl hover:text-indigo-400 transition-colors"></i>';

        content.innerHTML += `
        <div class="${bgCard} border rounded-2xl p-4 shadow-sm relative transition-all">
            <div class="flex items-center gap-4">
                <button onclick="toggleTugas('${tgs.ID_Tugas}', '${isSelesai ? 'BELUM' : 'SELESAI'}')" class="shrink-0 focus:outline-none active:scale-90 transition-transform">${iconCheck}</button>
                <div class="flex-1 min-w-0">
                    <div class="flex justify-between items-center mb-1">
                        <span class="text-[10px] font-bold text-indigo-500 bg-indigo-50 dark:bg-indigo-500/10 px-2 py-0.5 rounded-md"><i class="fa-solid fa-user-tag"></i> ${tgs.Nama_Kru}</span>
                        <button onclick="hapusTugas('${tgs.ID_Tugas}')" class="text-red-400 hover:text-red-600 text-xs px-1"><i class="fa-solid fa-trash"></i></button>
                    </div>
                    <h4 class="${colorTitle} font-bold text-sm mb-1">${tgs.Area_Tugas}</h4>
                    <p class="text-xs text-slate-500"><i class="fa-solid fa-toolbox text-amber-500 w-4"></i> Alat: ${tgs.Alat_Bawaan}</p>
                </div>
            </div>
        </div>`;
    });
}

async function submitNewTugas(event) {
    event.preventDefault();
    const btn = document.getElementById('submitTugasBtn');
    btn.innerText = "Menyimpan...";
    btn.disabled = true;

    const newItem = {
        Nama_Kru: document.getElementById('tugasNama').value,
        Area_Tugas: document.getElementById('tugasArea').value,
        Alat_Bawaan: document.getElementById('tugasAlat').value
    };

    try {
        await apiRequest({ action: 'create_tugas', item: newItem });
        closeAddTugasModal();
        document.getElementById('addTugasForm').reset();
        showToast("Tugas Kru Ditambahkan!");
        loadTugasData(true);
    } catch (e) {
        showToast("Gagal menambah tugas.");
    } finally {
        btn.disabled = false;
        btn.innerText = "Simpan Tugas Pra-Acara";
    }
}

async function toggleTugas(id, statusBaru) {
    const tgs = tugasData.find(t => t.ID_Tugas === id);
    if (tgs) {
        tgs.Status = statusBaru;
        localStorage.setItem('tugasDataCache', JSON.stringify(tugasData));
        renderTugas();
    }
    try {
        await apiRequest({ action: 'toggle_tugas', id: id, status: statusBaru });
        loadTugasData(true);
    } catch (e) {
        showToast("Gagal update status");
        loadTugasData(true);
    }
}

async function hapusTugas(id) {
    if (!confirm("Yakin hapus tugas ini?")) return;
    try {
        await apiRequest({ action: 'delete_tugas', id: id });
        showToast("Tugas dihapus!");
        loadTugasData(true);
    } catch (e) {
        showToast("Gagal hapus tugas.");
    }
}

// ============================================
// MODUL 3: CETAK PDF
// ============================================
function openReportModal() {
    document.getElementById('reportModal').classList.remove('hidden');
}

function closeReportModal() {
    document.getElementById('reportModal').classList.add('hidden');
}

function generatePDF(type) {
    const isBawaanOnly = confirm("Cetak HANYA Barang 'Akan Dibawa' (OK) atau SELURUH Master Inventaris (Cancel)?");
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const dateStr = new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("DEPARTEMEN KEBERSIHAN", 105, 20, { align: "center" });
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Pertemuan Wilayah 2027 (${isBawaanOnly ? 'Akan Dibawa' : 'Master'})`, 105, 26, { align: "center" });
    doc.line(14, 30, 196, 30);

    let fileName = "";
    let dataToPrint = inventoryData;
    if (isBawaanOnly) {
        dataToPrint = inventoryData.filter(i => i.Dibawa_Ke_Gedung === 'YA' || i.Dibawa_Ke_Gedung === true || String(i.Dibawa_Ke_Gedung).toUpperCase() === 'YA');
    }

    if (type === 'stok') {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.text("LAPORAN SISA STOK AKHIR", 14, 40);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.text(`Tanggal Unduh: ${dateStr}`, 14, 45);

        const tableHeaders = [["Nama Barang", "Keterangan", "Lokasi", "Total", "Dipakai", "SISA"]];
        let alatData = [];
        let habisPakaiData = [];

        dataToPrint.forEach(item => {
            const locFinal = item.Lokasi_Box ? `${item.Lokasi_Simpan} (${item.Lokasi_Box})` : (item.Lokasi_Simpan || 'Gudang');
            const rowData = [
                item.Nama_Barang,
                item.Keterangan || '-',
                locFinal,
                `${item.Total_Stok} ${item.Satuan}`,
                `${item.Sedang_Dipakai} ${item.Satuan}`,
                `${item.Sisa_Stok} ${item.Satuan}`
            ];
            if (item.Kategori === "Alat / Sabun") alatData.push(rowData);
            else habisPakaiData.push(rowData);
        });

        let currentY = 50;
        if (alatData.length > 0) {
            doc.setFont("helvetica", "bold");
            doc.setFontSize(10);
            doc.setTextColor(16, 185, 129);
            doc.text("KATEGORI: ALAT / SABUN", 14, currentY);
            doc.autoTable({
                startY: currentY + 3, head: tableHeaders, body: alatData, theme: 'grid',
                headStyles: { fillColor: [16, 185, 129] },
                styles: { fontSize: 8, font: "helvetica", valign: 'middle', cellPadding: 2 },
                columnStyles: { 5: { fontStyle: 'bold', textColor: [225, 29, 72] } },
                margin: { top: 10 }
            });
            currentY = doc.lastAutoTable.finalY + 10;
        }

        if (habisPakaiData.length > 0) {
            if (currentY > 250) { doc.addPage(); currentY = 20; }
            doc.setFont("helvetica", "bold");
            doc.setFontSize(10);
            doc.setTextColor(59, 130, 246);
            doc.text("KATEGORI: HABIS PAKAI", 14, currentY);
            doc.autoTable({
                startY: currentY + 3, head: tableHeaders, body: habisPakaiData, theme: 'grid',
                headStyles: { fillColor: [59, 130, 246] },
                styles: { fontSize: 8, font: "helvetica", valign: 'middle', cellPadding: 2 },
                columnStyles: { 5: { fontStyle: 'bold', textColor: [225, 29, 72] } },
                margin: { top: 10 }
            });
        }
        fileName = `Laporan_Stok_${isBawaanOnly ? 'Akan_Dibawa' : 'Master'}_Kebersihan.pdf`;
    } else if (type === 'penggunaan') {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.text("LAPORAN RIWAYAT PENGGUNAAN BARANG", 14, 40);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.text(`Tanggal Unduh: ${dateStr}`, 14, 45);

        const tableHeaders = [["Kategori", "Nama Barang", "Satuan", "Kru Peminjam & Waktu"]];
        let tableData = [];
        const sortedData = [...dataToPrint].sort((a, b) => a.Kategori.localeCompare(b.Kategori));

        sortedData.forEach(item => {
            const logs = item.Dipinjam_Oleh ? item.Dipinjam_Oleh.replace(/;/g, '\n') : '-';
            if (logs !== '-') {
                tableData.push([item.Kategori, item.Nama_Barang, item.Satuan, logs]);
            }
        });

        doc.autoTable({
            startY: 50, head: tableHeaders, body: tableData, theme: 'grid',
            headStyles: { fillColor: [16, 185, 129] },
            styles: { fontSize: 8, font: "helvetica", valign: 'middle' }
        });
        fileName = `Laporan_Penggunaan_${isBawaanOnly ? 'Akan_Dibawa' : 'Master'}_Kebersihan.pdf`;
    }

    doc.save(fileName);
    closeReportModal();
    showToast("PDF Berhasil Diunduh!");
}
