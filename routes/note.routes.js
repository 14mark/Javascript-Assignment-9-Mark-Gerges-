const express = require('express');
const router = express.Router();
const noteController = require('../controllers/note.controller');
const { auth } = require('../middleware/auth');

// Note: The path here is just '/' because it combines with '/notes' in server.js

// 1. Create a Single Note
router.post('/', auth, noteController.createNote);

// 6. Retrieve paginated list of notes sorted by createdAt descending
router.get('/paginate-sort', auth, noteController.getPaginatedNotes);

// 4. Update the title of ALL notes created by the logged-in user
router.patch('/all', auth, noteController.updateAllTitles);

// --- Added Assignment Endpoint Extensions (Q8, Q9, Q10) ---
// Note: These must sit ABOVE the /:noteId route so Express doesn't mistake these words for IDs.

// 8. Get a note for logged-in user by its content
router.get('/note-by-content', auth, noteController.getNoteByContent);

// 9. Retrieves all notes for the logged-in user with user information (Populate)
router.get('/note-with-user', auth, noteController.getNotesWithUser);

// 10. Using aggregation, retrieves all notes with user information and title search
router.get('/aggregate', auth, noteController.getNotesAggregate);

// --- Dynamic Route Parameters (Q2, Q3, Q5, Q7) ---

// 7. Get a note by its id
router.get('/:noteId', auth, noteController.getNoteById);

// 2. Update a Single Note by ID (PATCH)
router.patch('/:noteId', auth, noteController.updateNote);

// 3. Replace entire note document (PUT)
router.put('/replace/:noteId', auth, noteController.replaceNote);

// 5. Delete a single Note by its ID
router.delete('/:noteId', auth, noteController.deleteNote);

// --- Added Assignment Endpoint Extension (Q11) ---

// 11. Delete all notes for the logged-in user
router.delete('/', auth, noteController.deleteAllNotes);

module.exports = router;