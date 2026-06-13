const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name is required']
    },
    email: {
        type: String,
        unique: true,
        required: [true, 'Email is required']
    },
    password: {
        type: String,
        required: [true, 'Password is required']
    },
    phone: {
        type: String,
        required: [true, 'Phone number is required']
    },
    age: {
        type: Number,
        min: [18, 'Age must be at least 18'],
        max: [60, 'Age cannot exceed 60']
    }
});

module.exports = mongoose.model('User', userSchema);