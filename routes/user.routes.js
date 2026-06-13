const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { auth } = require('../middleware/auth');

router.post('/signup', userController.signup);
router.post('/login', userController.login);

// Protected routes (require valid JWT token in headers)
router.patch('/', auth, userController.updateUser);
router.delete('/', auth, userController.deleteUser);
router.get('/', auth, userController.getUserData);

module.exports = router;