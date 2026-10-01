// =============================================================
// ระบบจัดการสมาชิก (Authentication): Login, Register, Logout
// ตกแต่งระบบแจ้งเตือน (Alert/Toast/Confirm) สไตล์ Mutalu Dark Theme
// =============================================================

// 0. โหลด SweetAlert2 และใส่สไตล์ธีมมูเตลูอัตโนมัติ
function initSweetAlert() {
    return new Promise((resolve) => {
        // ใส่ CSS ตกแต่งให้เข้ากับธีมมูเตลู (Dark & Neon Purple Glow)
        if (!document.getElementById('mutalu-swal-style')) {
            const style = document.createElement('style');
            style.id = 'mutalu-swal-style';
            style.innerHTML = `
                .mutalu-swal-popup {
                    background: #14121e !important;
                    border: 1px solid rgba(210, 97, 255, 0.4) !important;
                    border-radius: 1.25rem !important;
                    box-shadow: 0 0 35px rgba(210, 97, 255, 0.3) !important;
                    color: #ffffff !important;
                    font-family: inherit !important;
                }
                .mutalu-swal-title {
                    color: #ffffff !important;
                    font-weight: 700 !important;
                    font-size: 1.25rem !important;
                }
                .mutalu-swal-html {
                    color: #d1bbf0 !important;
                    font-size: 0.95rem !important;
                }
                .mutalu-swal-confirm-btn {
                    background: linear-gradient(135deg, #d261ff, #8b3dff) !important;
                    border: none !important;
                    border-radius: 0.75rem !important;
                    padding: 0.65rem 1.8rem !important;
                    font-weight: 600 !important;
                    color: #ffffff !important;
                    box-shadow: 0 4px 15px rgba(210, 97, 255, 0.4) !important;
                    cursor: pointer !important;
                    transition: all 0.2s ease !important;
                }
                .mutalu-swal-confirm-btn:hover {
                    opacity: 0.9 !important;
                    transform: translateY(-1px) !important;
                }
                .mutalu-swal-cancel-btn {
                    background: #231f33 !important;
                    border: 1px solid rgba(255, 255, 255, 0.15) !important;
                    border-radius: 0.75rem !important;
                    padding: 0.65rem 1.5rem !important;
                    font-weight: 600 !important;
                    color: #d1d5db !important;
                    cursor: pointer !important;
                    margin-right: 0.5rem !important;
                    transition: all 0.2s ease !important;
                }
                .mutalu-swal-cancel-btn:hover {
                    background: #312b47 !important;
                    color: #ffffff !important;
                }
                .mutalu-toast-popup {
                    background: #14121e !important;
                    border: 1px solid rgba(210, 97, 255, 0.5) !important;
                    border-radius: 1rem !important;
                    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6), 0 0 20px rgba(210, 97, 255, 0.3) !important;
                    color: #ffffff !important;
                }
                .mutalu-toast-popup .swal2-title {
                    color: #ffffff !important;
                    font-size: 0.95rem !important;
                }
                .mutalu-toast-popup .swal2-html-container {
                    color: #c58cfa !important;
                    font-size: 0.85rem !important;
                }
                .swal2-timer-progress-bar {
                    background: #d261ff !important;
                }
            `;
            document.head.appendChild(style);
        }

        if (window.Swal) return resolve(window.Swal);

        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/sweetalert2@11';
        script.onload = () => resolve(window.Swal);
        document.head.appendChild(script);
    });
}

// ฟังก์ชันแสดง Alert Modal สไตล์มูเตลู
async function notifyAlert({ icon = 'info', title, text = '' }) {
    await initSweetAlert();
    return Swal.fire({
        icon,
        title,
        text,
        customClass: {
            popup: 'mutalu-swal-popup',
            title: 'mutalu-swal-title',
            htmlContainer: 'mutalu-swal-html',
            confirmButton: 'mutalu-swal-confirm-btn'
        },
        confirmButtonText: 'ตกลง',
        buttonsStyling: false
    });
}

// ฟังก์ชันแสดง Toast มุมขวาบน (แจ้งเตือนสั้นๆ แล้วหายไปเอง 2.5 วินาที)
async function notifyToast({ icon = 'success', title, text = '' }) {
    await initSweetAlert();
    const Toast = Swal.mixin({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 2500,
        timerProgressBar: true,
        customClass: {
            popup: 'mutalu-toast-popup',
            title: 'mutalu-swal-title',
            htmlContainer: 'mutalu-swal-html'
        },
        didOpen: (toast) => {
            toast.addEventListener('mouseenter', Swal.stopTimer);
            toast.addEventListener('mouseleave', Swal.resumeTimer);
        }
    });
    return Toast.fire({ icon, title, text });
}

// ฟังก์ชันยืนยัน (Confirm Box สไตล์มูเตลู)
async function notifyConfirm({ title, text, confirmText = 'ยืนยัน', cancelText = 'ยกเลิก', icon = 'warning' }) {
    await initSweetAlert();
    const result = await Swal.fire({
        icon,
        title,
        text,
        showCancelButton: true,
        confirmButtonText: confirmText,
        cancelButtonText: cancelText,
        customClass: {
            popup: 'mutalu-swal-popup',
            title: 'mutalu-swal-title',
            htmlContainer: 'mutalu-swal-html',
            confirmButton: 'mutalu-swal-confirm-btn',
            cancelButton: 'mutalu-swal-cancel-btn'
        },
        buttonsStyling: false,
        reverseButtons: true
    });
    return result.isConfirmed;
}

// 1. ฟังก์ชันสมัครสมาชิก (Register)
async function handleRegister(e) {
    if (e) e.preventDefault();

    const email = document.getElementById('register-email')?.value.trim();
    const password = document.getElementById('register-password')?.value;
    const confirmPassword = document.getElementById('register-confirm-password')?.value;

    if (!email || !password || !confirmPassword) {
        notifyToast({ icon: 'warning', title: 'กรุณากรอกข้อมูลให้ครบทุกช่อง' });
        return;
    }

    if (password !== confirmPassword) {
        notifyToast({ icon: 'error', title: 'รหัสผ่านและยืนยันรหัสผ่านไม่ตรงกัน' });
        return;
    }

    if (password.length < 8) {
        notifyToast({ icon: 'warning', title: 'รหัสผ่านต้องมีความยาวไม่ต่ำกว่า 8 ตัวอักษร' });
        return;
    }

    try {
        const res = await fetch('/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email,
                password,
                confirmPassword,
                comfirmPassword: confirmPassword
            })
        });

        const data = await res.json();

        if (res.ok) {
            await notifyAlert({
                icon: 'success',
                title: 'สมัครสมาชิกสำเร็จ!',
                text: 'ยินดีต้อนรับสู่ Mutalu กรุณาเข้าสู่ระบบเพื่อใช้งาน'
            });
            // สลับกลับมาหน้าเข้าสู่ระบบอัตโนมัติ
            document.getElementById('register-view')?.classList.add('hidden');
            document.getElementById('login-view')?.classList.remove('hidden');
            const loginEmailInput = document.getElementById('login-email');
            if (loginEmailInput) loginEmailInput.value = email;
        } else {
            notifyAlert({
                icon: 'error',
                title: 'สมัครสมาชิกไม่สำเร็จ',
                text: data.message || 'เกิดข้อผิดพลาดในการสมัครสมาชิก'
            });
        }
    } catch (err) {
        console.error(err);
        notifyToast({ icon: 'error', title: 'ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้' });
    }
}

// 2. ฟังก์ชันเข้าสู่ระบบ (Login)
async function handleLogin(e) {
    if (e) e.preventDefault();

    const email = document.getElementById('login-email')?.value.trim();
    const password = document.getElementById('login-password')?.value;

    if (!email || !password) {
        notifyToast({ icon: 'warning', title: 'กรุณากรอกอีเมลและรหัสผ่าน' });
        return;
    }

    try {
        const res = await fetch('/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();

        if (res.ok) {
            // ปิด Modal Popup
            document.getElementById('login-modal')?.classList.add('hidden');
            // แสดงสถานะล็อกอินบน Header
            renderLoggedInState(data.user);

            notifyToast({
                icon: 'success',
                title: 'เข้าสู่ระบบสำเร็จ!',
                text: `ยินดีต้อนรับ ${data.user.name || data.user.email}`
            });
        } else {
            notifyAlert({
                icon: 'error',
                title: 'เข้าสู่ระบบไม่สำเร็จ',
                text: data.message || 'อีเมลหรือรหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง'
            });
        }
    } catch (err) {
        console.error(err);
        notifyToast({ icon: 'error', title: 'ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้' });
    }
}

// 3. ฟังก์ชันออกจากระบบ (Logout)
async function handleLogout() {
    const isConfirmed = await notifyConfirm({
        title: 'ยืนยันการออกจากระบบ',
        text: 'คุณต้องการออกจากระบบ Mutalu ใช่หรือไม่?',
        confirmText: 'ออกจากระบบ',
        cancelText: 'ยกเลิก',
        icon: 'question'
    });

    if (!isConfirmed) return;

    try {
        const res = await fetch('/logout', { method: 'POST' });
        if (res.ok) {
            await notifyToast({
                icon: 'success',
                title: 'ออกจากระบบสำเร็จ',
                text: 'ไว้พบกันใหม่ ขอให้มีวันที่ดี!'
            });
            setTimeout(() => {
                window.location.reload();
            }, 800);
        } else {
            const data = await res.json().catch(() => ({}));
            notifyAlert({
                icon: 'error',
                title: 'เกิดข้อผิดพลาด',
                text: data.message || 'ไม่สามารถออกจากระบบได้'
            });
        }
    } catch (err) {
        console.error(err);
        notifyToast({ icon: 'error', title: 'เกิดข้อผิดพลาดในการเชื่อมต่อกับเซิร์ฟเวอร์' });
    }
}

// 4. ฟังก์ชันเปลี่ยนหน้าตาปุ่ม Login ให้แสดงชื่อผู้ใช้ + ปุ่มออกจากระบบ
function renderLoggedInState(user) {
    if (!user) return;

    const loggedInHTML = `
        <div class="flex items-center gap-3">
            <span class="text-sm font-semibold text-[#c58cfa]">
                <i class="fa-solid fa-circle-user mr-1"></i> ${user.name || user.email}
            </span>
            <button onclick="handleLogout()" 
                class="border border-red-500/60 bg-red-500/20 text-red-300 hover:bg-red-500 hover:text-white px-3 py-1.5 rounded-xl text-xs font-semibold transition-all">
                ออกจากระบบ
            </button>
        </div>
    `;

    const mobileLoggedInHTML = `
        <div class="flex flex-col gap-2 mt-2">
            <span class="text-sm font-semibold text-[#c58cfa]">
                <i class="fa-solid fa-circle-user mr-1"></i> ${user.name || user.email}
            </span>
            <button onclick="handleLogout()" 
                class="border border-red-500/60 bg-red-500/20 text-red-300 hover:bg-red-500 hover:text-white px-4 py-2 rounded-xl text-sm font-semibold transition-all">
                ออกจากระบบ
            </button>
        </div>
    `;

    // Desktop
    const desktopAuth = document.getElementById('desktop-auth-area');
    if (desktopAuth) desktopAuth.innerHTML = loggedInHTML;

    // Mobile
    const mobileAuth = document.getElementById('mobile-auth-area');
    if (mobileAuth) mobileAuth.innerHTML = mobileLoggedInHTML;
}


// 5. ตรวจสอบสถานะการล็อกอินอัตโนมัติ (เช็คกับ /api/me)
function checkAuthStatus() {
    fetch('/api/me')
        .then(res => res.json())
        .then(data => {
            if (data.isLoggedIn && data.user) {
                renderLoggedInState(data.user);
            }
        })
        .catch(err => console.log('Auth check error:', err));
}

// 6. ไฮไลต์แท็บเมนูที่กำลังเปิดอยู่ (Active Navigation)
function highlightActiveNav() {
    let current = (window.location.pathname.split('/').pop() || 'Home').replace('.html', '').toLowerCase();
    if (current === '') current = 'home';
    document.querySelectorAll('.nav-menu a').forEach(link => {
        let linkPage = (link.getAttribute('href') || '').split('/').pop().replace('.html', '').toLowerCase();
        if (linkPage === current) {
            link.classList.add('active');
        }
    });
}

// 7. จัดการประวัติการทำนาย (History Widget Controller)
let currentHistoryData = [];
let activeHistoryFilter = 'all';

async function handleOpenHistory() {
    try {
        const res = await fetch('/api/me');
        const data = await res.json();

        if (data.isLoggedIn && data.user) {
            openHistoryModal(data.user);
        } else {
            showHistoryLoginAlert();
        }
    } catch (err) {
        console.error('Check auth error:', err);
        showHistoryLoginAlert();
    }
}

function showHistoryLoginAlert() {
    if (window.Swal) {
        Swal.fire({
            icon: 'warning',
            title: 'กรุณาเข้าสู่ระบบก่อน',
            text: 'คุณต้องเข้าสู่ระบบเพื่อดูและบันทึกประวัติการทำนายดวงชะตาของคุณ',
            showCancelButton: true,
            confirmButtonText: '<i class="fa-solid fa-right-to-bracket mr-1.5"></i> เข้าสู่ระบบทันที',
            cancelButtonText: 'ไว้ทีหลัง',
            customClass: {
                popup: 'mutalu-swal-popup',
                title: 'mutalu-swal-title',
                htmlContainer: 'mutalu-swal-html',
                confirmButton: 'mutalu-swal-confirm-btn',
                cancelButton: 'mutalu-swal-cancel-btn'
            },
            buttonsStyling: false
        }).then((result) => {
            if (result.isConfirmed) {
                window.location.href = '/login';
            }
        });
    } else {
        if (confirm('กรุณาเข้าสู่ระบบก่อนเพื่อดูประวัติการทำนาย ต้องการเข้าสู่ระบบตอนนี้เลยหรือไม่?')) {
            window.location.href = '/login';
        }
    }
}

function openHistoryModal(user) {
    const modal = document.getElementById('history-modal');
    const content = document.getElementById('history-modal-content');
    const userTag = document.getElementById('history-user-tag');

    if (!modal || !content) return;

    if (user && userTag) {
        userTag.innerText = user.name || user.email;
        userTag.classList.remove('hidden');
    }

    modal.classList.remove('hidden');
    requestAnimationFrame(() => {
        modal.classList.remove('opacity-0');
        content.classList.remove('scale-95');
        content.classList.add('scale-100');
    });

    fetchUserHistoryList();
}

function closeHistoryModal() {
    const modal = document.getElementById('history-modal');
    const content = document.getElementById('history-modal-content');
    if (!modal || !content) return;

    modal.classList.add('opacity-0');
    content.classList.remove('scale-100');
    content.classList.add('scale-95');

    setTimeout(() => {
        modal.classList.add('hidden');
    }, 300);
}

function handleHistoryBackdropClick(e) {
    if (e.target.id === 'history-modal') {
        closeHistoryModal();
    }
}

async function fetchUserHistoryList() {
    const container = document.getElementById('history-items-list');
    if (!container) return;

    container.innerHTML = `
        <div class="flex flex-col items-center justify-center py-16 gap-3 text-purple-300">
            <i class="fa-solid fa-circle-notch fa-spin text-3xl text-[#d261ff]"></i>
            <span class="text-sm">กำลังโหลดประวัติของคุณ...</span>
        </div>
    `;

    try {
        const res = await fetch('/api/history');
        const data = await res.json();

        if (res.ok && data.success) {
            currentHistoryData = data.history || [];
            renderHistoryListItems();
        } else {
            renderHistoryEmptyState('ไม่สามารถโหลดประวัติได้');
        }
    } catch (err) {
        console.error('Fetch history error:', err);
        renderHistoryEmptyState('เกิดข้อผิดพลาดในการเชื่อมต่อ');
    }
}

function filterHistoryTab(category) {
    activeHistoryFilter = category;
    document.querySelectorAll('.history-filter-btn').forEach(btn => {
        if (btn.getAttribute('data-filter') === category) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    renderHistoryListItems();
}

function renderHistoryListItems() {
    const container = document.getElementById('history-items-list');
    const countLabel = document.getElementById('history-count-label');
    const clearBtn = document.getElementById('history-clear-all-btn');
    if (!container) return;

    const filtered = activeHistoryFilter === 'all'
        ? currentHistoryData
        : currentHistoryData.filter(item => (item.category || '').toLowerCase() === activeHistoryFilter);

    if (countLabel) countLabel.innerText = `${filtered.length} รายการ`;

    if (clearBtn) {
        if (currentHistoryData.length > 0) {
            clearBtn.classList.remove('hidden');
        } else {
            clearBtn.classList.add('hidden');
        }
    }

    if (!filtered || filtered.length === 0) {
        renderHistoryEmptyState();
        return;
    }

    let html = '';
    filtered.forEach(item => {
        const date = new Date(item.createdAt);
        const dateThai = date.toLocaleDateString('th-TH', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        let badgeClass = 'bg-purple-500/20 text-purple-300 border-purple-500/40';
        let iconClass = 'fa-solid fa-cards';
        let categoryName = 'ไพ่ทาโร่';

        if (item.category === 'siemsee') {
            badgeClass = 'bg-amber-500/20 text-amber-300 border-amber-500/40';
            iconClass = 'fa-solid fa-scroll';
            categoryName = 'เซียมซี';
        } else if (item.category === 'birthday') {
            badgeClass = 'bg-pink-500/20 text-pink-300 border-pink-500/40';
            iconClass = 'fa-solid fa-cake-candles';
            categoryName = 'วันเกิด';
        }

        const itemId = `hist-${item._id}`;
        html += `
            <div class="rounded-2xl bg-white/[0.03] border border-[#d261ff]/20 hover:border-[#d261ff]/50 transition-all duration-200 hover:bg-white/[0.05] relative group overflow-hidden">
                <div class="flex items-center justify-between p-4 pb-2">
                    <div class="flex items-center gap-2 flex-wrap">
                        <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full border ${badgeClass} flex items-center gap-1.5">
                            <i class="${iconClass}"></i> ${categoryName}
                        </span>
                        <span class="text-xs text-gray-400">
                            <i class="fa-regular fa-clock mr-1"></i> ${dateThai}
                        </span>
                    </div>
                    <button onclick="deleteHistoryItem('${item._id}')" title="ลบรายการนี้"
                        class="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-400 transition-all text-xs p-1 cursor-pointer flex-shrink-0">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>

                ${item.selectedItems && item.selectedItems.length > 0 ? `
                    <div class="flex flex-wrap gap-1.5 px-4 pb-2">
                        ${item.selectedItems.map(name => `
                            <span class="text-xs bg-[#231e36] text-[#e0cbff] px-2.5 py-1 rounded-lg border border-[#d261ff]/30 font-medium">
                                ✨ ${name}
                            </span>
                        `).join('')}
                    </div>
                ` : ''}

                ${item.prediction ? (() => {
                    const isLong = item.prediction.length > 200;
                    return `
                    <div class="px-4 pb-4">
                        <div id="pred-${itemId}" class="text-sm text-gray-300 leading-relaxed whitespace-pre-line bg-[#0d0c14]/40 p-3 rounded-xl border border-white/5 ${isLong ? 'max-h-[4.5rem] overflow-hidden' : ''}" style="transition: max-height 0.4s ease">
                            ${item.prediction}
                        </div>
                        ${isLong ? `
                        <button onclick="togglePrediction('${itemId}')" id="togbtn-${itemId}"
                            class="mt-1.5 text-[11px] text-[#d261ff] hover:text-white transition-colors cursor-pointer flex items-center gap-1">
                            <i class="fa-solid fa-chevron-down text-[10px]" id="togicon-${itemId}"></i>
                            <span id="togtxt-${itemId}">ดูเพิ่มเติม</span>
                        </button>` : ''}
                    </div>`;
                })() : ''}
            </div>
        `;
    });

    container.innerHTML = html;
}

function renderHistoryEmptyState(message) {
    const container = document.getElementById('history-items-list');
    if (!container) return;

    container.innerHTML = `
        <div class="flex flex-col items-center justify-center py-12 px-4 text-center">
            <div class="w-16 h-16 rounded-full bg-[#231a3d] border border-[#d261ff]/30 flex items-center justify-center mb-4 shadow-[0_0_20px_rgba(210,97,255,0.2)]">
                <i class="fa-solid fa-crystal-ball text-2xl text-[#d261ff]"></i>
            </div>
            <h3 class="text-base font-bold text-white mb-1">
                ${message || 'ยังไม่มีประวัติการทำนายในหมวดนี้'}
            </h3>
            <p class="text-xs text-gray-400 max-w-sm mb-5">
                คุณยังไม่ได้เปิดคำทำนายดวงชะตา ลองเริ่มต้นเปิดไพ่ทาโร่หรือเสี่ยงเซียมซีตอนนี้เลย!
            </p>
            <div class="flex flex-wrap gap-2 justify-center">
                <a href="/Tarot" class="px-4 py-2 bg-[#d261ff]/20 hover:bg-[#d261ff]/30 border border-[#d261ff]/50 rounded-xl text-xs font-semibold text-white transition-all no-underline">
                    ดูไพ่ทาโร่
                </a>
                <a href="/Siemsee" class="px-4 py-2 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/50 rounded-xl text-xs font-semibold text-amber-200 transition-all no-underline">
                    สุ่มเซียมซี
                </a>
            </div>
        </div>
    `;
}

function togglePrediction(itemId) {
    const predEl = document.getElementById(`pred-${itemId}`);
    const iconEl = document.getElementById(`togicon-${itemId}`);
    const txtEl = document.getElementById(`togtxt-${itemId}`);
    if (!predEl) return;

    const isExpanded = predEl.dataset.expanded === 'true';
    if (isExpanded) {
        predEl.style.maxHeight = '4.5rem';
        predEl.classList.add('overflow-hidden');
        predEl.dataset.expanded = 'false';
        if (iconEl) iconEl.style.transform = 'rotate(0deg)';
        if (txtEl) txtEl.textContent = 'ดูเพิ่มเติม';
    } else {
        predEl.style.maxHeight = predEl.scrollHeight + 'px';
        predEl.classList.remove('overflow-hidden');
        predEl.dataset.expanded = 'true';
        if (iconEl) iconEl.style.transform = 'rotate(180deg)';
        if (txtEl) txtEl.textContent = 'ย่อข้อความ';
    }
}

async function deleteHistoryItem(id) {
    try {
        const res = await fetch(`/api/history/${id}`, { method: 'DELETE' });
        if (res.ok) {
            currentHistoryData = currentHistoryData.filter(i => i._id !== id);
            renderHistoryListItems();
            if (window.notifyToast) {
                notifyToast({ icon: 'success', title: 'ลบรายการสำเร็จ' });
            }
        }
    } catch (err) {
        console.error(err);
    }
}

async function confirmClearAllHistory() {
    if (window.notifyConfirm) {
        const ok = await notifyConfirm({
            title: 'ล้างประวัติทั้งหมด?',
            text: 'คุณต้องการลบประวัติการทำนายทั้งหมดของคุณใช่หรือไม่ การกระทำนี้ไม่สามารถย้อนกลับได้',
            confirmText: 'ล้างประวัติ',
            cancelText: 'ยกเลิก',
            icon: 'warning'
        });
        if (!ok) return;
    } else if (!confirm('คุณต้องการลบประวัติการทำนายทั้งหมดใช่หรือไม่?')) {
        return;
    }

    try {
        const res = await fetch('/api/history', { method: 'DELETE' });
        if (res.ok) {
            currentHistoryData = [];
            renderHistoryListItems();
            if (window.notifyToast) {
                notifyToast({ icon: 'success', title: 'ล้างประวัติเรียบร้อยแล้ว' });
            }
        }
    } catch (err) {
        console.error(err);
    }
}

// ผูกฟังก์ชันเข้ากับ window เพื่อให้ inline onclick เรียกได้
window.handleRegister = handleRegister;
window.handleLogin = handleLogin;
window.handleLogout = handleLogout;
window.renderLoggedInState = renderLoggedInState;
window.checkAuthStatus = checkAuthStatus;
window.highlightActiveNav = highlightActiveNav;
window.notifyAlert = notifyAlert;
window.notifyToast = notifyToast;
window.notifyConfirm = notifyConfirm;
window.handleOpenHistory = handleOpenHistory;
window.openHistoryModal = openHistoryModal;
window.closeHistoryModal = closeHistoryModal;
window.handleHistoryBackdropClick = handleHistoryBackdropClick;
window.filterHistoryTab = filterHistoryTab;
window.deleteHistoryItem = deleteHistoryItem;
window.confirmClearAllHistory = confirmClearAllHistory;
window.togglePrediction = togglePrediction;

// เรียกตรวจสอบสถานะและไฮไลต์เมนูทันที
checkAuthStatus();
highlightActiveNav();

