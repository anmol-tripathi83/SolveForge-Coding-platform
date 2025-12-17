const express = require('express');
const userMiddleware = require("../middleware/userMiddleware");
const {submitCode, runCode} = require("../controllers/userSubmission");

const submitRouter = express.Router();

// Route to submit the code by the user [with hidden testCases]
submitRouter.post("/submit/:id", userMiddleware, submitCode);

// Route to run the code by the user [with visible TestCases]
submitRouter.post("/run/:id", userMiddleware, runCode);

module.exports = submitRouter;