// เอาไว้ซ่อนเมนูเมื่อใช้ในมือถือ
const menuToggle = document.getElementById('menu-toggle');
const navMenu = document.getElementById('nav-menu');

//ตรวจสอบว่ามี Element ทั้งสองจริงในหน้านี้หรือไม่ (ป้องกัน Error)
if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
        //ถ้าไฮไลท์เมนูอยู่ให้เอาออกถ้าไม่มีให้ไฮไลท์เมนู
        navMenu.classList.toggle('active');

        // สลับรูป ไอคอน
        const icon = menuToggle.querySelector('i');
        if (navMenu.classList.contains('active')) {
            icon.classList.remove('fa-bars');
            icon.classList.add('fa-xmark');
        } else {
            icon.classList.remove('fa-xmark');
            icon.classList.add('fa-bars');
        }
    });
}