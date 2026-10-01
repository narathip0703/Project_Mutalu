require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const expressSession = require('express-session');
const ejs = require('ejs');
const flash = require('connect-flash');
const bcrypt = require('bcrypt');
const path = require('path');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

// ==================== 1. ป้องกัน Server ล่มจาก Uncaught Error ====================
process.on('uncaughtException', (err) => {
    console.error('[CRITICAL] Uncaught Exception:', err);
});
process.on('unhandledRejection', (reason, promise) => {
    console.error('[CRITICAL] Unhandled Rejection at:', promise, 'reason:', reason);
});

const app = express();
const PORT = process.env.PORT || 3000;

// ==================== 2. เชื่อมต่อ MongoDB Atlas ====================
mongoose.connect(process.env.MONGODB_URL)
    .then(() => {
        console.log('connected to MongoDB Atlas!');
    })
    .catch((error) => {
        console.error('Error connect to MongoDB Atlas:', error.message);
    });

// ==================== 3. Security Headers (Helmet) ====================
app.use(helmet({
    contentSecurityPolicy: false, // ปิด CSP เริ่มต้น เพื่อให้ CDN ภายนอก (Tailwind, FontAwesome, SweetAlert2, Google Fonts) ทำงานได้ปกติ
    crossOriginEmbedderPolicy: false
}));

// ==================== 4. Rate Limiting ป้องกัน DoS และ Brute Force ====================
// ตัวจำกัดทั่วไป: 150 คำขอต่อนาที ต่อ IP
const globalLimiter = rateLimit({
    windowMs: 1 * 60 * 1000,
    max: 150,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'คำขอถี่เกินไป กรุณารอสักครู่แล้วลองใหม่อีกครั้ง' }
});
app.use(globalLimiter);

// ตัวจำกัดเฉพาะ Login / Register: ไม่เกิน 10 ครั้งต่อ 15 นาที เพื่อป้องกันการสุ่มรหัสผ่าน
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'คุณพยายามเข้าสู่ระบบหรือสมัครสมาชิกบ่อยเกินไป กรุณารอ 15 นาที' }
});

// ==================== 5. จำกัดขนาด Payload ป้องกัน Memory Exhaustion ====================
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));
app.use(express.static(path.join(__dirname, '../')));

// ==================== 6. ตั้งค่า Session ให้ปลอดภัย ====================
app.use(expressSession({
    secret: process.env.SESSION_SECRET || 'mutalu_default_secret_key_change_in_env',
    saveUninitialized: false,
    resave: false,
    cookie: {
        httpOnly: true, // ป้องกันการขโมยคุกกี้ Session ผ่าน XSS
        sameSite: 'lax', // ป้องกันการโจมตี CSRF
        secure: process.env.NODE_ENV === 'production', // ใช้ secure cookie หากรันบน HTTPS
        maxAge: 24 * 60 * 60 * 1000 // คุกกี้ 1 วัน
    }
}));

app.use(flash());
app.set('view engine', 'ejs');

// ==================== Helpers ป้องกัน NoSQL Injection ====================
function sanitizeString(val) {
    if (typeof val !== 'string') return '';
    return val.trim();
}

//Controllers
const indexController = require('./controllers/indexController');

// Routes หน้าเว็บหลัก
app.get('/', indexController);
app.get('/Home', indexController);

// หน้าบริการดูดวงต่างๆ (Clean URLs)
app.get('/Tarot', (req, res) => res.sendFile(path.join(__dirname, '../Tarot.html')));
app.get('/Siemsee', (req, res) => res.sendFile(path.join(__dirname, '../Siemsee.html')));
app.get('/Birthday', (req, res) => res.sendFile(path.join(__dirname, '../Birthday.html')));
app.get('/result', (req, res) => res.sendFile(path.join(__dirname, '../result.html')));
app.get('/history', (req, res) => res.sendFile(path.join(__dirname, '../head-foot/history.html')));

// หน้า Login / Register
app.get('/login', (req, res) => res.sendFile(path.join(__dirname, '../login.html')));
app.get('/register', (req, res) => res.redirect('/login?tab=register'));

// ==================== Database Schemas & Models ====================
const usersSchema = new mongoose.Schema({
    name: {
        type: String,
        default: function () {
            return this.email ? this.email.split('@')[0] : 'User';
        }
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    }
});

const historySchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    category: {
        type: String,
        required: true
    },
    selectedItems: {
        type: [String],
        default: []
    },
    prediction: {
        type: String
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const fortuneSchema = new mongoose.Schema({
    id: { type: Number, required: true, unique: true },
    text: { type: String, required: true }
});

const User = mongoose.model("user", usersSchema);
const History = mongoose.model("history", historySchema);
const Fortune = mongoose.model("fortune", fortuneSchema);

// ==================== API ดูดวงเซียมซี ====================
app.get('/api/fortunes', async (req, res, next) => {
    try {
        const fortunes = await Fortune.find().sort({ id: 1 }).lean();
        res.json(fortunes);
    } catch (error) {
        next(error);
    }
});

app.get('/api/fortunes/random', async (req, res, next) => {
    try {
        const count = await Fortune.countDocuments();
        if (count === 0) return res.status(404).json({ message: 'ไม่พบข้อมูลคำทำนาย' });
        const random = Math.floor(Math.random() * count);
        const fortune = await Fortune.findOne().skip(random).lean();
        res.json(fortune);
    } catch (error) {
        next(error);
    }
});

// ==================== Authentication API (ป้องกัน Brute Force ด้วย authLimiter) ====================
app.post('/register', authLimiter, async (req, res, next) => {
    try {
        const email = sanitizeString(req.body.email).toLowerCase();
        const password = typeof req.body.password === 'string' ? req.body.password : '';
        const confirmPassword = typeof req.body.confirmPassword === 'string'
            ? req.body.confirmPassword
            : (typeof req.body.comfirmPassword === 'string' ? req.body.comfirmPassword : '');

        if (!email || !password || !confirmPassword) {
            return res.status(400).json({ message: 'กรุณากรอกข้อมูลให้ครบทุกช่อง' });
        }

        // ตรวจสอบรูปแบบอีเมลพื้นฐาน
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ message: 'รูปแบบอีเมลไม่ถูกต้อง' });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({ message: 'รหัสผ่านไม่ตรงกัน' });
        }
        if (password.length < 8) {
            return res.status(400).json({ message: 'รหัสผ่านต้องมีความยาวไม่ต่ำกว่า 8 ตัวอักษร' });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'อีเมลนี้ถูกใช้งานแล้ว' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({
            email,
            password: hashedPassword
        });
        await newUser.save();

        res.status(200).json({ message: 'สมัครสมาชิกสำเร็จ!' });
    } catch (error) {
        next(error);
    }
});

app.post('/login', authLimiter, async (req, res, next) => {
    try {
        const email = sanitizeString(req.body.email).toLowerCase();
        const password = typeof req.body.password === 'string' ? req.body.password : '';

        if (!email || !password) {
            return res.status(400).json({ message: 'กรุณากรอกอีเมลและรหัสผ่าน' });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' });
        }

        // บันทึกข้อมูลเข้า Session
        req.session.userId = user._id;
        req.session.userName = user.name;
        req.session.userEmail = user.email;

        res.status(200).json({
            message: 'เข้าสู่ระบบสำเร็จ',
            user: { id: user._id, name: user.name, email: user.email }
        });
    } catch (error) {
        next(error);
    }
});

app.get('/api/me', (req, res) => {
    if (req.session && req.session.userId) {
        res.json({
            isLoggedIn: true,
            user: {
                id: req.session.userId,
                name: req.session.userName,
                email: req.session.userEmail
            }
        });
    } else {
        res.json({ isLoggedIn: false });
    }
});

app.post('/logout', (req, res) => {
    req.session.destroy((error) => {
        if (error) return res.status(500).json({ message: 'ไม่สามารถออกจากระบบได้' });
        res.clearCookie('connect.sid');
        res.json({ message: 'ออกจากระบบสำเร็จ' });
    });
});

// ==================== API จัดการประวัติการทำนาย (History) ====================
app.get('/api/history', async (req, res, next) => {
    try {
        if (!req.session || !req.session.userId) {
            return res.status(401).json({ message: 'กรุณาเข้าสู่ระบบก่อน' });
        }
        const histories = await History.find({ userId: req.session.userId }).sort({ createdAt: -1 }).lean();
        res.json({ success: true, history: histories });
    } catch (error) {
        next(error);
    }
});

app.post('/api/history', async (req, res, next) => {
    try {
        if (!req.session || !req.session.userId) {
            return res.status(401).json({ message: 'กรุณาเข้าสู่ระบบก่อน' });
        }

        const category = sanitizeString(req.body.category) || 'tarot';
        const selectedItems = Array.isArray(req.body.selectedItems)
            ? req.body.selectedItems.map(item => sanitizeString(item)).filter(Boolean)
            : [];
        const prediction = sanitizeString(req.body.prediction);

        const newHistory = new History({
            userId: req.session.userId,
            category,
            selectedItems,
            prediction
        });
        await newHistory.save();
        res.status(201).json({ success: true, history: newHistory });
    } catch (error) {
        next(error);
    }
});

app.delete('/api/history', async (req, res, next) => {
    try {
        if (!req.session || !req.session.userId) {
            return res.status(401).json({ message: 'กรุณาเข้าสู่ระบบก่อน' });
        }
        await History.deleteMany({ userId: req.session.userId });
        res.json({ success: true, message: 'ลบประวัติสำเร็จ' });
    } catch (error) {
        next(error);
    }
});

app.delete('/api/history/:id', async (req, res, next) => {
    try {
        if (!req.session || !req.session.userId) {
            return res.status(401).json({ message: 'กรุณาเข้าสู่ระบบก่อน' });
        }
        const itemId = req.params.id;
        if (!mongoose.Types.ObjectId.isValid(itemId)) {
            return res.status(400).json({ message: 'รูปแบบ ID ไม่ถูกต้อง' });
        }
        const deleted = await History.findOneAndDelete({ _id: itemId, userId: req.session.userId });
        if (!deleted) {
            return res.status(404).json({ message: 'ไม่พบรายการที่ต้องการลบ' });
        }
        res.json({ success: true, message: 'ลบรายการสำเร็จ' });
    } catch (error) {
        next(error);
    }
});

// ป้องกัน IDOR: ดูประวัติได้เฉพาะของตนเองเท่านั้น
app.get('/users/:id/history', async (req, res, next) => {
    try {
        if (!req.session || !req.session.userId) {
            return res.status(401).json({ message: 'กรุณาเข้าสู่ระบบก่อน' });
        }
        if (req.session.userId.toString() !== req.params.id.toString()) {
            return res.status(403).json({ message: 'ไม่มีสิทธิ์เข้าถึงข้อมูลของผู้อื่น' });
        }
        const histories = await History.find({ userId: req.session.userId }).sort({ createdAt: -1 }).lean();
        if (!histories || histories.length === 0) {
            return res.status(404).json({ message: 'ไม่พบประวัติการทำนาย' });
        }
        res.json(histories);
    } catch (error) {
        next(error);
    }
});

// ปิดกั้น Route สร้าง User ตรง เพื่อความปลอดภัย
app.post('/users', (req, res) => {
    res.status(403).json({ message: 'ไม่อนุญาตให้สร้างผู้ใช้ผ่านช่องทางนี้ กรุณาใช้ /register' });
});

// ==================== 7. Global 404 & Error Handler ป้องกัน Server หลุด/ล่ม ====================
app.use('/api', (req, res) => {
    res.status(404).json({ message: 'ไม่พบ API Endpoint ที่ระบุ' });
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error('[SERVER ERROR]', err);
    if (res.headersSent) {
        return next(err);
    }
    res.status(err.status || 500).json({
        message: 'เกิดข้อผิดพลาดภายในระบบ กรุณาลองใหม่อีกครั้ง'
    });
});

// นำไฟล์ app.js ไปรัน
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
