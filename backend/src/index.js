const express = require('express')
const app = express();
// config the dotenv
require('dotenv').config();

const main =  require('./config/db')
const cookieParser =  require('cookie-parser');

// convert incoming json into js object
app.use(express.json());
// to parse incoming json format cookie
app.use(cookieParser());


main()
.then(async ()=>{
    app.listen(process.env.PORT, ()=>{
        console.log("Server listening at port number: "+ process.env.PORT);
    })
})
.catch(err=> console.log("Error Occurred: "+err));
