const express = require('express');
const adminMiddleware = require('../middleware/adminMiddleware');
const createProblem = require('../controllers/problemQueries');

const problemRouter =  express.Router();

// These three require admin access
// Create
problemRouter.post("/create", adminMiddleware, createProblem);
// // update
// problemRouter.patch("/:id", adminMiddleware, updateProblem);
// // delete 
// problemRouter.delete("/:id", adminMiddleware, deleteProblem);


// // These three don't require admin access
// // fetch
// problemRouter.get("/:id", getProblemById);
// problemRouter.get("/", getAllProblems);
// // Problem solved by particular user
// problemRouter.get("/user", solvedAllProblemsByUser);

module.exports = problemRouter;