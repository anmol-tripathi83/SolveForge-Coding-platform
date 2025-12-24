const express = require('express');
const adminMiddleware = require('../middleware/adminMiddleware');
const videoRouter =  express.Router();
const {generateUploadSignature, saveVideoMetadata, deleteVideo} = require("../controllers/vedioQuery")

// create the vedio for that frontend wants some data
videoRouter.get("/create/:problemId", adminMiddleware, generateUploadSignature);

// After upload save the meta data to the DB
videoRouter.post("/save", adminMiddleware, saveVideoMetadata);

// Delete the uploaded vedio
videoRouter.delete("/delete/:problemId", adminMiddleware, deleteVideo);

module.exports = videoRouter;