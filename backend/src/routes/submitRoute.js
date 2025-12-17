const express = require('express');
const userMiddleware = require("../middleware/userMiddleware");
const submitCode = require("../controllers/userSubmission");

const submitRouter = express.Router();

// Route to submit the code by the user
submitRouter.post("/submit/:id", userMiddleware, submitCode);

module.exports = submitRouter;