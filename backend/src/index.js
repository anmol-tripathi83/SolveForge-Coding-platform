const express = require('express')
const app = express();
require('dotenv').config();   // dotenv config to access the env var

const main =  require('./config/db')     // to connect to DB
const cookieParser =  require('cookie-parser');

const authRouter = require("./routes/userAuth");
const redisClient = require('./config/redis');
const problemRouter = require('./routes/problemRoute');
const submitRouter = require('./routes/submitRoute');
const aiRouter = require('./routes/aiChatting');
const videoRouter = require('./routes/videoRouter');
const cors = require('cors');

// handling cors error
app.use(cors({    // whatever data I send I send it to this given origin
    origin: 'http://localhost:5173',
    credentials: true 
}))

// convert incoming json into js object
app.use(express.json());
// to parse incoming json format cookie
app.use(cookieParser());

app.use('/user', authRouter);
app.use('/problem', problemRouter);
app.use('/submission', submitRouter);
app.use('/ai', aiRouter);
app.use('/video', videoRouter);

// Now this function parallely handle the connection of both DB (mongoDB and redis DB)
const InitalizeConnection = async ()=>{
    try{
        await Promise.all([main(), redisClient.connect()]);
        console.log("DB Connected");
        
        app.listen(process.env.PORT, ()=>{
            console.log("Server listening at port number: "+ process.env.PORT);
        })
    }
    catch(err){
        console.log("Error: "+err);
    }
}

InitalizeConnection();