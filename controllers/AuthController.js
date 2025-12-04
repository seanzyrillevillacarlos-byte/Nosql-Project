const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'your_super_secret_key_123';

exports.registeraccount = async (req, res) => {
    try {
        const { username, email, password } = req.body;
        
        const uname = (username || '').trim();
        const mail = (email || '').trim().toLowerCase();
        const pwd = (password || '');

        if (!uname || uname.length < 3) {
            return res.status(400).json({ field: 'username', message: 'Username must be at least 3 characters.' });
        }
        if (!mail) {
            return res.status(400).json({ field: 'email', message: 'Email is required.' });
        }
        if (!pwd || pwd.length < 6) {
            return res.status(400).json({ field: 'password', message: 'Password must be at least 6 characters.' });
        }

        const existingEmail = await User.findOne({ email: mail });
        if (existingEmail) {
            return res.status(400).json({ field: 'email', message: "User with this email already exists." });
        }
        
        const escapedUsername = uname.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const existingUsername = await User.findOne({ userName: { $regex: new RegExp(`^${escapedUsername}$`, 'i') } });
        if (existingUsername) {
            return res.status(400).json({ field: 'username', message: "Username is already taken." });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(pwd, salt);

        const newUser = await User.create({
            userName: uname,
            email: mail,
            password: hashedPassword
        });

        const token = jwt.sign({ id: newUser._id, userID: newUser.userID }, JWT_SECRET, { expiresIn: '1h' });

        res.status(201).json({ 
            message: "User registered successfully", 
            token: token,
            user: { id: newUser._id, userID: newUser.userID, userName: newUser.userName, email: newUser.email }
        });

    } catch (error) {
        console.error("Register Error:", error);
        if (error && (error.code === 11000 || (error.name === 'MongoServerError' && error.code === 11000))) {
            const dupField = error.keyPattern && Object.keys(error.keyPattern)[0];
            const field = dupField === 'userName' ? 'username' : (dupField || 'email');
            return res.status(400).json({ field, message: `${field} is already taken.` });
        }
        if (error && error.name === 'ValidationError') {
            const firstKey = Object.keys(error.errors || {})[0];
            return res.status(400).json({ field: firstKey || 'input', message: error.message || 'Invalid input.' });
        }
        res.status(500).json({ message: "Server error during registration." });
    }
};

exports.login = async (req, res) => {
    try {
        const { username, email, password } = req.body;
        
        if (!username || !email || !password) {
            return res.status(400).json({
                field: !username ? 'username' : (!email ? 'email' : 'password'),
                message: 'All fields (username, email, password) are required.'
            });
        }

        const user = await User.findOne({ 
            $or: [
                { userName: username, email },
                { username: username, email }
            ]
        });
        if (!user) {
            return res.status(400).json({ message: "Invalid email or password." });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid email or password." });
        }

        const token = jwt.sign({ id: user._id, userID: user.userID || user.userId }, JWT_SECRET, { expiresIn: '1h' });

        res.status(200).json({ 
            message: "Login successful", 
            token: token,
            user: { id: user._id, userID: user.userID || user.userId, userName: user.userName || user.username, email: user.email }
        });

    } catch (error) {
        console.error("Login Error:", error);
        if (error && error.name === 'ValidationError') {
            const firstKey = Object.keys(error.errors || {})[0];
            return res.status(400).json({ field: firstKey || 'input', message: error.message || 'Invalid input.' });
        }
        res.status(500).json({ message: "Server error during login." });
    }
};