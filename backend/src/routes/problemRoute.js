const express = require('express');
const adminMiddleware = require('../middleware/adminMiddleware');
const userMiddleware = require('../middleware/userMiddleware');
const {createProblem, updateProblem, deleteProblem, getProblemById, getAllProblem, allSolvedProblembyUser, problemSubmissions} = require('../controllers/problemQueries');

const problemRouter =  express.Router();

// These three require admin access
// Create
problemRouter.post("/create", adminMiddleware, createProblem);
// update : we are using put instead of patch, because patch check each entry which is edited then it update
problemRouter.put("/update/:id",adminMiddleware, updateProblem);
// delete 
problemRouter.delete("/delete/:id",adminMiddleware, deleteProblem);


// These three don't require admin access
// fetch
problemRouter.get("/problemById/:id",userMiddleware,getProblemById);
problemRouter.get("/getAllProblems",userMiddleware, getAllProblem);
// count of Problem solved by particular user
problemRouter.get("/problemsSolvedByUser",userMiddleware, allSolvedProblembyUser);

// route to get all submitted submission for particular problem
problemRouter.get("/getAllSubmissions/:pid", userMiddleware, problemSubmissions);

module.exports = problemRouter;  