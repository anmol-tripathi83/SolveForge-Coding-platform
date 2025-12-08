const jwt = require("jsonwebtoken");
const User = require("../models/user");
const redisClient = require("../config/redis");

const userMiddleware = async (req,res,next)=>{
    try{
        const {token} = req.cookies;

        if(!token) throw new Error("Token is not present");

        // It return whatever is used to build the token i.e _id and emailId
        const payload = jwt.verify(token, process.env.JWT_KEY);

        const {_id} = payload;

        if(!_id){
            throw new Error("Invalid token");
        }

        // now find the user with given _id
        const user = await User.findById(_id);

        if(!user){
            throw new Error("User Doesn't Exist");
        }

        // check whether the given token is present in blocklist of redis it present then it is invalid token
        const IsBlocked = await redisClient.exists(`token:${token}`);  // entries be like => token:32e2dsf32dsfds23sdfds3rdfsd4tfsgdfg5 in redis DB

        if(IsBlocked) throw new Error("Invalid Token");

        req.user = user;

        next();
    }
    catch(err){
        res.status(401).send("Error: "+ err.message)
    }

}

module.exports = userMiddleware;