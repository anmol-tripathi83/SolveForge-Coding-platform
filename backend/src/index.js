const express = require('express')
const app = express();
require('dotenv').config();   // dotenv config to access the env var

const main =  require('./config/db')     // to connect to DB
const cookieParser =  require('cookie-parser');

const authRouter = require("./routes/userAuth");

// convert incoming json into js object
app.use(express.json());
// to parse incoming json format cookie
app.use(cookieParser());

app.use('/user', authRouter);


main()
.then(async ()=>{
    app.listen(process.env.PORT, ()=>{
        console.log("Server listening at port number: "+ process.env.PORT);
    })
})
.catch(err=> console.log("Error Occurred: "+err));
