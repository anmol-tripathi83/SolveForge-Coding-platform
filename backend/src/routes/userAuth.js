const express = require('express');
const { register, login, logout, getProfile } = require('../controllers/userAuthent');
const userMiddleware = require('../middleware/userMiddleware');

const authRouter =  express.Router();

// Register the user 
authRouter.post('/register', register);   // route to register only user
// login
authRouter.post('/login', login);
// logout
authRouter.post('/logout', userMiddleware, logout);    // we are using middleware to check token is valid or not
// GetProfile
authRouter.get('/getProfile', getProfile);

module.exports = authRouter;