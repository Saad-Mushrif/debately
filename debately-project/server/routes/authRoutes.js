const express = require('express');
const router = express.Router();
const { register, login, getAllUsers, approveJudge, deleteUser } = require('../controllers/authController');

router.post('/register', register);
router.post('/login', login);
router.get('/users', getAllUsers);
router.put('/approve/:id', approveJudge);
router.delete('/user/:id', deleteUser);

module.exports = router;