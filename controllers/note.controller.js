const Note = require('../models/Note');

// ===================================================================
// 1. Create a Single Note
// ===================================================================
exports.createNote = async (req, res) => {
    try {
        const { title, content } = req.body;
        const loggedInUserId = req.userId; // Extracted from token by auth middleware

        const newNote = new Note({
            title,
            content,
            userId: loggedInUserId
        });

        await newNote.save();
        res.status(201).json({ message: "Note Created" });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// ===================================================================
// 2. Update a Single Note by ID (PATCH) - Only Owner
// ===================================================================
exports.updateNote = async (req, res) => {
    try {
        const { noteId } = req.params;
        const { title, content } = req.body;
        const loggedInUserId = req.userId;

        const note = await Note.findById(noteId);
        if (!note) {
            return res.status(404).json({ message: "note not found" });
        }

        // Ownership validation check
        if (note.userId.toString() !== loggedInUserId) {
            return res.status(403).json({ message: " you are not the owner" });
        }

        if (title) note.title = title;
        if (content) note.content = content;

        const updatedNote = await note.save();
        res.status(200).json({ message: "updated", note: updatedNote });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// ===================================================================
// 3. Replace entire note document (PUT) - Only Owner
// ===================================================================
exports.replaceNote = async (req, res) => {
    try {
        const { noteId } = req.params;
        const { title, content, userId } = req.body;
        const loggedInUserId = req.userId;

        const note = await Note.findById(noteId);
        if (!note) {
            return res.status(404).json({ message: "note note found" });
        }

        // Ownership validation check
        if (note.userId.toString() !== loggedInUserId) {
            return res.status(403).json({ message: "you are not the owner" });
        }

        note.title = title;
        note.content = content;
        if (userId) note.userId = userId; 

        const replacedNote = await note.save();
        res.status(200).json(replacedNote);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// ===================================================================
// 4. Update the title of ALL notes created by the logged-in user
// ===================================================================
exports.updateAllTitles = async (req, res) => {
    try {
        const { title } = req.body;
        const loggedInUserId = req.userId;

        const userNotesCount = await Note.countDocuments({ userId: loggedInUserId });
        if (userNotesCount === 0) {
            return res.status(403).json({ message: " you are not the owner " });
        }

        await Note.updateMany({ userId: loggedInUserId }, { $set: { title: title } });
        res.status(200).json({ message: " all notes updated " });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// ===================================================================
// 5. Delete a single Note by its ID - Only Owner
// ===================================================================
exports.deleteNote = async (req, res) => {
    try {
        const { noteId } = req.params;
        const loggedInUserId = req.userId;

        const note = await Note.findById(noteId);
        if (!note) {
            return res.status(404).json({ message: "note  not found" });
        }

        // Ownership validation check
        if (note.userId.toString() !== loggedInUserId) {
            return res.status(403).json({ message: "you are not the owner" });
        }

        await Note.findByIdAndDelete(noteId);
        res.status(200).json({ message: "deleted", note: note });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// ===================================================================
// 6. Retrieve paginated list of notes sorted by createdAt descending
// ===================================================================
exports.getPaginatedNotes = async (req, res) => {
    try {
        const loggedInUserId = req.userId;
        
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 3;
        const skipIndex = (page - 1) * limit;

        const notes = await Note.find({ userId: loggedInUserId })
            .sort({ createdAt: -1 }) 
            .limit(limit)
            .skip(skipIndex);

        res.status(200).json(notes);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// ===================================================================
// 7. Get a single note by its ID (Owner Only)
// ===================================================================
exports.getNoteById = async (req, res) => {
    try {
        const { noteId } = req.params;
        const loggedInUserId = req.userId;

        const note = await Note.findById(noteId);

        if (!note) {
            return res.status(404).json({ message: "Note not found" });
        }

        if (note.userId.toString() !== loggedInUserId) {
            return res.status(403).json({ message: "you are not the owner" });
        }

        res.status(200).json(note);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// ===================================================================
// 8. Get a note for logged-in user by its content
// ===================================================================
exports.getNoteByContent = async (req, res) => {
    try {
        const loggedInUserId = req.userId;
        const { content } = req.query; 

        const note = await Note.findOne({ userId: loggedInUserId, content });

        if (!note) {
            return res.status(404).json({ message: "No note found" });
        }

        res.status(200).json(note);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// ===================================================================
// 9. Retrieves all notes with selected note & user info (Populate)
// ===================================================================
exports.getNotesWithUser = async (req, res) => {
    try {
        const loggedInUserId = req.userId;

        const notes = await Note.find({ userId: loggedInUserId })
            .select('title userId createdAt')
            .populate('userId', 'email');

        res.status(200).json(notes);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// ===================================================================
// 10. Using aggregation, retrieve notes with user info and title search
// ===================================================================
exports.getNotesAggregate = async (req, res) => {
    try {
        const mongoose = require('mongoose');
        const loggedInUserId = req.userId;
        const { title } = req.query; 

        const pipeline = [
            {
                $match: {
                    userId: new mongoose.Types.ObjectId(loggedInUserId),
                    title: title
                }
            },
            {
                $lookup: {
                    from: 'users', // Matches collection name in MongoDB (usually lowercase plural)
                    localField: 'userId',
                    foreignField: '_id',
                    as: 'user'
                }
            },
            {
                $unwind: '$user'
            },
            {
                $project: {
                    _id: 0,
                    title: 1,
                    userId: 1,
                    createdAt: 1,
                    'user.name': 1,
                    'user.email': 1
                }
            }
        ];

        const results = await Note.aggregate(pipeline);
        res.status(200).json(results);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// ===================================================================
// 11. Delete all notes for the logged-in user
// ===================================================================
exports.deleteAllNotes = async (req, res) => {
    try {
        const loggedInUserId = req.userId;

        await Note.deleteMany({ userId: loggedInUserId });

        res.status(200).json({ message: "Deleted" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};