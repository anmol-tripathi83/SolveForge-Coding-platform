const express = require('express');
const { register, login, logout, getProfile, adminRegister, deleteProfile} = require('../controllers/userAuthent');
const userMiddleware = require('../middleware/userMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const authRouter =  express.Router();

// Register the user 
authRouter.post('/register', register);   // route to register only user
// login
authRouter.post('/login', login);
// logout
authRouter.post('/logout', userMiddleware, logout);    // we are using middleware to check token is valid or not
// Registering the admin
authRouter.post('/admin/register', adminMiddleware, adminRegister);  // only admin can register the next admin so middleware is used to check whether curr user is admin or not and its token is valid or not
// GetProfile
authRouter.get('/getProfile', userMiddleware, getProfile);

// Deleting Account
authRouter.delete('/deleteProfile', userMiddleware, deleteProfile);

// route to check whether user is authenticated
authRouter.get('/checkAuth', userMiddleware, (req, res) =>{
    const reply = {
        _id: req.user._id,
        firstName: req.user.firstName,
        emailId: req.user.emailId,
        role: req.user.role
    }
    res.status(200). json({
        user: reply,
        message: "User is Authenticated"
    });
})

module.exports = authRouter;