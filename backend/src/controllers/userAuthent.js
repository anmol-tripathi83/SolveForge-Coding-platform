const redisClient = require("../config/redis");
const User =  require("../models/user")
const validate = require('../utils/validator');
const bcrypt = require("bcrypt");
const jwt = require('jsonwebtoken');

// To register the new User
const register = async (req,res)=>{
    try{
        // validate the data
        validate(req.body); 
        const {firstName, emailId, password}  = req.body;
        req.body.password = await bcrypt.hash(password, 10);   // no of iteration = 10

        req.body.role = 'user';   // we are make sure who regiter via this route is only be a user

        // emailId is already existed can be checked by User.exists(emailId);  but we dont need to do because create function will gave error if email already existed
        const checkExist = await User.exists({emailId});
        if(checkExist){
            return res.status(400).json({
                success: false,
                message: "User Already Exist!",
            });
        }

        const user = await User.create(req.body);
        // here we are refering user to access the resource after register without going to login 
        const token = jwt.sign({_id:user._id , emailId:emailId, role: "user"}, process.env.JWT_KEY, {expiresIn: 60*60});    // expiresIn(in sec)
        // adding token into cookie
        res.cookie('token',token,{maxAge: 60*60*1000});    // maxAge (in msec)

        // dont want to send all info of user hence preparing reply
        const reply = {
            _id: user._id,
            firstName: user.firstName,
            emailId: user.emailId,
            role: user.role
        }

        res.status(201).json({
            success: true,
            user: reply,
            message: "User Registered Successfully"
        });
    }
    catch(err){
        console.log("Error from signup Controller: ", err);
        res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
}

// To get login to existing user
const login = async (req,res)=>{
    try{
        const {emailId, password} = req.body;

        if(!emailId || !password){
            return res.status(400).json({
                success: false,
                message: "Invalid crediantals" 
            });
        }

        // find any user exist with given email
        const user = await User.findOne({emailId});

        // Check given password is correct or not
        const match = await bcrypt.compare(password, user.password);    // user.password is hash value

        if(!match){
            return res.status(400).json({
                success: false,
                message: "Incorrect Password"
            });
        }

        // create the jwt token
        const token =  jwt.sign({_id:user._id, emailId:emailId, role: user.role}, process.env.JWT_KEY, {expiresIn: 60*60});
        // add it the cookie
        res.cookie('token',token,{maxAge: 60*60*1000});

        // dont want to send all info of user hence preparing reply
        const reply = {
            _id: user._id,
            firstName: user.firstName,
            emailId: user.emailId,
            role: user.role
        }

        res.status(200).json({
            success: true,
            user: reply,
            message: "Logged In Succeessfully"
        });
    }
    catch(err){
        console.log("Error From Login Controller: ", err);
        res.status(500).json({
            success: false,
            message: "Internal Server Error"
        })
    }
}


// logOut feature : We are implementing using Redis(just like catch(fast))
const logout = async(req,res)=>{
    try{
       // validate the token, if already invalid then it is already logout
       // These above validation step is done using middleware now it comes here if valid token
       
       // fetch the valid the token 
       const {token} = req.cookies;
       const payload = jwt.decode(token);

       // Add the token into blocklist of redis till token expire is being completed
       // If anyone comes with the token in future who doesn't expires till now 
       // then we can devalidate it using redis blocklist so that we can confirm that given token is not valid now.
       await redisClient.set(`token:${token}`,'Blocked');   // corresponding me ek value set karna hota h here it is blocked
       await redisClient.expireAt(`token:${token}`,payload.exp);   // fix the expire,   payload have two properties - expire and create 

       // Finally we clear the cookies
       res.cookie("token", null, {expires: new Date(Date.now())});    // new token is null and expries in just now
       res.status(200).json({
            success: true,
            message: "Logout Successfully!"
       });
    }
    catch(err){
        console.log("Error from logout controller: ", err);
        res.status(503).json({   // 503 - service unavl using because of redis related error
            success: false,
            message: "Internal Server Error"
        });
    }
}

// Admin register feature only admin can register another admin
const adminRegister = async(req,res)=>{
    try{
        //  if(req.result.role!='admin') throw new Error("Invalid Credentials");    // can be used when no admin middleware , only using usermiddeleware and atlast can check role
        // validate the data;
        validate(req.body); 
        const {firstName, emailId, password}  = req.body;

        req.body.password = await bcrypt.hash(password, 10);

        // req.body.role = "admin";  // to make him admin

        const user =  await User.create(req.body);
        const token =  jwt.sign({_id:user._id , emailId:emailId, role:user.role},process.env.JWT_KEY,{expiresIn: 60*60});
        res.cookie('token',token,{maxAge: 60*60*1000});

        // dont want to send all info of admin hence preparing reply
        const reply = {
            _id: user._id,
            firstName: user.firstName,
            emailId: user.emailId,
            role: user.role
        }

        res.status(201).json({
            user: reply,
            message: "Admin Registered Successfully"
        });
    }
    catch(err){
        res.status(400).send("Error: "+err);
    }
}

const getProfile = async(req,res)=>{
    try{
       return res.status(200).send(req.user);
    }
    catch(err){
        res.status(400).send("User not authenticated");
    }
}


const deleteProfile = async(req,res)=>{
    try{
       const userId = req.user._id;
        // userSchema se delete
        await User.findByIdAndDelete(userId);

        // user ka Submissions bhi delete karo...
        // await Submission.deleteMany({userId});    // It deletes all submission with the userId but more robust way is written using post run in models/user.js
        
        res.status(200).send("Account Deleted Successfully");
    }
    catch(err){
        res.status(500).send("Internal Server Error");
    }
}

module.exports = {register, login, logout, getProfile, adminRegister, deleteProfile};