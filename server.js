const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const multer = require('multer');
const path = require('path');
const connectDB = require('./config/db');
const { registeraccount, login } = require('./controllers/AuthController');
const { createPost, view, myPosts, archivePost, deletePost } = require('./controllers/PostController');
const { listUsers, login: adminLogin, deleteuseraccount } = require('./controllers/Usercontroller');
const Admin = require('./models/Admin');
const bcrypt = require('bcryptjs');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    fileFilter: (req, file, cb) => {
        const allowedMimes = ['image/jpeg', 'image/png', 'image/gif'];
        if (allowedMimes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type. Only JPEG, PNG, and GIF are allowed.'));
        }
    }
});

app.use(express.json());
app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:5174'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use('/uploads', express.static('uploads'));

app.post('/api/auth/register', registeraccount);
app.post('/api/auth/login', login);
app.post('/api/admin/login', adminLogin);
app.post('/api/posts/create', upload.single('disasterImage'), createPost);
app.get('/api/posts', view);
app.get('/api/posts/my', myPosts);
app.post('/api/posts/archive', express.json(), archivePost);
app.delete('/api/posts/:postID', deletePost);
app.get('/api/admin/users', listUsers);
app.delete('/api/admin/users/:id', deleteuseraccount);

app.use((err, req, res, next) => {
    console.error('Error:', err);
    if (err instanceof multer.MulterError) {
        return res.status(400).json({ message: `Upload error: ${err.message}` });
    } else if (err) {
        return res.status(400).json({ message: err.message || 'Server error' });
    }
    next();
});

app.get('/', (req, res) => {
    res.send(`Server is running.\n\nDevelopment client: http://localhost:5173\nAPI endpoints: POST /api/auth/register, POST /api/auth/login, POST /api/posts/create, GET /api/posts?skip=0&limit=3`)
})

const start = async () => {
    await connectDB();
    try {
        const existing = await Admin.findOne({ adminName: 'AdminSean' });
        if (!existing) {
            const salt = await bcrypt.genSalt(10);
            const hashed = await bcrypt.hash('123456', salt);
            await Admin.create({ 
                adminID: 'admin-adminsean',
                adminName: 'AdminSean', 
                password: hashed 
            });
            console.log('🔑 Admin user seeded: AdminSean (ID: admin-adminsean)');
        }
    } catch (e) {
        console.error('Admin seed error:', e);
    }
    app.listen(PORT, () => {
        console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
};

start();