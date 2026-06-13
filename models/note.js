const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Title is required'],
        
        validate: {
            validator: function(value) {
           
                return value !== value.toUpperCase();
            },
            message: 'Title cannot be entirely uppercase (e.g., "FIRST NOTE" is invalid).'
        }
    },
    content: {
        type: String,
        required: [true, 'Content is required']
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', 
        required: [true, 'User ID is required']
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Note', noteSchema);