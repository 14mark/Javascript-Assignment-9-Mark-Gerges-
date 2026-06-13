const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const CryptoJS = require('crypto-js');
const { JWT_SECRET } = require('../middleware/auth');

const ENCRYPTION_KEY = 'your_secret_encryption_key_for_phone';

// 1. Signup API
exports.signup = async (req, res) => {
    try {
        const { name, email, password, phone, age } = req.body;

        // Check if email already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "Email already exists." });
        }

        // Hash Password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Encrypt Phone Number
        const encryptedPhone = CryptoJS.AES.encrypt(phone, ENCRYPTION_KEY).toString();

        const newUser = new User({
            name,
            email,
            password: hashedPassword,
            phone: encryptedPhone,
            age
        });

        await newUser.save();
        res.status(201).json({ message: "User added successfully." });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// 2. Login API
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "Invalid email or password" });
        }

        // Compare password with hashed password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid email or password" });
        }

        // Generate JWT token valid for 1 hour
        const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '1h' });

        res.status(200).json({ message: "Login successful", token });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 3. Update User Info API (Except Password)
exports.updateUser = async (req, res) => {
    try {
        const { name, email, age } = req.body;
        const loggedInUserId = req.userId; // Obtained from auth middleware

        // Check if the user trying to update exists
        const user = await User.findById(loggedInUserId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // If email is changing, check uniqueness
        if (email && email !== user.email) {
            const emailExists = await User.findOne({ email });
            if (emailExists) {
                return res.status(400).json({ message: "Email already exists." });
            }
            user.email = email;
        }

        if (name) user.name = name;
        if (age) user.age = age;

        await user.save();
        res.status(200).json({ message: "User updated" });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// 4. Delete User API
exports.deleteUser = async (req, res) => {
    try {
        const loggedInUserId = req.userId;

        const deletedUser = await User.findByIdAndDelete(loggedInUserId);
        if (!deletedUser) {
            return res.status(404).json({ message: "User not found" });
        }

        res.status(200).json({ message: "User deleted" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 5. Get User Data API
exports.getUserData = async (req, res) => {
    try {
        const loggedInUserId = req.userId;

        const user = await User.findById(loggedInUserId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};