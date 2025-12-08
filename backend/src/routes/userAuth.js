const express = require('express');
const { register, login, logout, getProfile } = require('../controllers/userAuthent');

const authRouter =  express.Router();

// Register
authRouter.post('/register', register);
// login
authRouter.post('/login', login);
// logout
authRouter.post('/logout', logout);
// GetProfile
authRouter.get('/getProfile', getProfile);

module.exports = authRouter;