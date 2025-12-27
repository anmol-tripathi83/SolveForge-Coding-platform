const Problem = require("../models/problem");
const Submission = require("../models/submission");
const User = require("../models/user");
const { getLanguageId, submitBatch } = require("../utils/problemUtility");
const SolutionVideo = require("../models/solutionVideo");


const createProblem = async (req, res) => {
    const { title, description, difficulty, tags, visibleTestCases, 
        hiddenTestCases, startCode, referenceSolution } = req.body;

    try {
        // Validate required fields
        if (!referenceSolution || !Array.isArray(referenceSolution)) {
            return res.status(400).send("Reference solution is required");
        }
        
        if (!visibleTestCases || !Array.isArray(visibleTestCases)) {
            return res.status(400).send("Visible test cases are required");
        }

        // Test each reference solution against all visible test cases
        for (const solution of referenceSolution) {
            const { language, completeCode } = solution;
            
            // Get Piston configuration for the language
            const languageConfig = getLanguageId(language);
            
            console.log(`Testing ${language} solution with ${visibleTestCases.length} test cases...`);
            
            // Execute the solution against all test cases
            const batchResults = await submitBatch(completeCode, languageConfig, visibleTestCases);
            console.log(batchResults);
            
            // Check if any test failed
            const failedTests = batchResults.filter(test => test.status_id !== 3);
            
            if (failedTests.length > 0) {
                const errorDetails = failedTests.map((test, index) => 
                `Test case ${index + 1}: ${test.error}`
                ).join('\n');
                
                return res.status(400).send(
                `Reference solution for ${language} failed:\n${errorDetails}`
                );
            }
            
            console.log(`✓ All tests passed for ${language}`);
        }

        // All reference solutions passed - save problem to database
        const userProblem = await Problem.create({
            ...req.body,
            problemCreator: req.user._id
        });

        res.status(201).send({
            messgae: "Problem Saved Successfully",
            userProblem
        });

    } catch (err) {
        console.error("Error creating problem:", err);
        res.status(400).send("Error: " + err.message);
    }
};


const updateProblem = async (req,res)=>{ 
    const {id} = req.params;    // fetch id of problem which is going to update
    const {title,description,difficulty,tags,
        visibleTestCases,hiddenTestCases,startCode,
        referenceSolution
    } = req.body;

    try{
        if(!id){
            return res.status(400).send("Missing ID Field");
        }   

        // Validate required fields
        if (!referenceSolution || !Array.isArray(referenceSolution)) {
            return res.status(400).send("Reference solution is required");
        }
        
        if (!visibleTestCases || !Array.isArray(visibleTestCases)) {
            return res.status(400).send("Visible test cases are required");
        }

        const DsaProblem =  await Problem.findById(id);
        if(!DsaProblem){
            return res.status(404).send("Problem with the given ID is not found");
        }
        
        // Test each reference solution against all visible test cases
        for (const solution of referenceSolution) {
            const { language, completeCode } = solution;
            
            // Get Piston configuration for the language
            const languageConfig = getLanguageId(language);
            
            console.log(`Testing ${language} solution with ${visibleTestCases.length} test cases...`);
            
            // Execute the solution against all test cases
            const batchResults = await submitBatch(completeCode, languageConfig, visibleTestCases);
            
            // Check if any test failed
            const failedTests = batchResults.filter(test => test.status_id !== 3);
            
            if (failedTests.length > 0) {
                const errorDetails = failedTests.map((test, index) => 
                `Test case ${index + 1}: ${test.error}`
                ).join('\n');
                
                return res.status(400).send(
                `Reference solution for ${language} failed:\n${errorDetails}`
                );
            }
            console.log(`✓ All tests passed for ${language}`);
        }

        // if referenceSoln is correct for all visible testcases then update it into DB
        const newProblem = await Problem.findByIdAndUpdate(id , {...req.body}, {runValidators:true, new:true});    // runValidator to run all the schema related validation which doesnot run incase of update by default  and new: true means return new updated obj
    
        res.status(200).send({
            message: "Problem is updated",
            newProblem
        });
    }
    catch(err){
        res.status(500).send("Error: "+err);
    }
}

const deleteProblem = async(req,res)=>{
    const {id} = req.params;
    try{
        if(!id)
        return res.status(400).send("ID is Missing");

        const deletedProblem = await Problem.findByIdAndDelete(id);

        if(!deletedProblem) return res.status(404).send("Problem with the given ID is not found");

        res.status(200).send("Problem Successfully Deleted");
    }
    catch(err){
        res.status(500).send("Error: "+err);
    }
}


const getProblemById = async(req,res)=>{
    const {id} = req.params;
    try{
        if(!id)
        return res.status(400).send("ID is Missing");

        // we dont want to send the hidden testcases, problem_creator to the frontend
        const problem = await Problem.findById(id).select('_id title description difficulty tags visibleTestCases startCode referenceSolution');
        // also works =>  const problem = await Problem.findById(id).select('-hiddenTesCases -problemCreator');

        if(!problem) return res.status(404).send("Problem with the given ID is not found");

        // Fetch the particular vedioSoln associated to this problem if found
        const video = await SolutionVideo.findOne({ problemId: id });

        // if vedio exist then send it with problem otherwise send only prpblem
        if(video){    
            const responseData = {
                ...problem.toObject(),   // convert document into object so that spread op works
                secureUrl: video.secureUrl,
                cloudinaryPublicId: video.cloudinaryPublicId,
                thumbnailUrl: video.thumbnailUrl,
                duration: video.duration
            }

            return res.status(200).send(responseData);  
        }

        res.status(200).send(problem);
    }
    catch(err){
        res.status(500).send("Error: "+err);
    }
}

const getAllProblem = async(req,res)=>{
    try{
        // 1. Fetch all problems
        const allProblems = await Problem.find({}).select('_id title difficulty tags').lean();    // lean because it convert plain js object(fast)   // It will fetch all the problems

        if(allProblems.length==0)
                return res.status(404).send("Problems are not found");

        // 2. Extract problem IDs
        const problemIds = allProblems.map(p => p._id);

        // 3. Fetch only problemIds which have videos
        const videos = await SolutionVideo.find({
            problemId: { $in: problemIds }
        })
        .select('problemId')
        .lean();

        // 4. Create Set for O(1) lookup
        const videoProblemSet = new Set(
            videos.map(v => v.problemId.toString())
        );

        // 5. Merge hasVideo flag
        const response = allProblems.map(problem => ({
            ...problem,
            hasVideo: videoProblemSet.has(problem._id.toString())
        }));

        res.status(200).send(response);
    }
    catch(err){
        res.status(500).send("Error: "+err);
    }
}

// It will return all solved problem by the user array
const allSolvedProblembyUser = async(req, res) =>{
    try{
        const userId = req.user._id;

        const user =  await User.findById(userId).populate({   // help to populate inside problem as it is ref to problem act as a join operation: populate will expand problemId to its full detail
            path:"problemSolved",   // and we are customizing what we need in problemSolved 
            select:"_id title difficulty tags"
        });
        
        res.status(200).send(user.problemSolved);    // we dont need full detail of problem we want solvedarr only
    }
    catch(err){
      res.status(500).send("Server Error");
    }
}

// It will return all the previous submissions for particular problem
const problemSubmissions = async(req, res) =>{
    try{
        const userId = req.user._id;
        const problemId = req.params.pid;

        const result = await Submission.find({userId, problemId});
        
        if(result.length==0){
            return res.status(200).json({
                messgae: "No Previous Submission Found",
                result: []
            });
        }

        res.status(200).json({
            message: "All submission fetched successfully",
            result
        });
    }
    catch(err){
        res.status(500).send("Internal Server Error");
    }
}

module.exports = { createProblem, updateProblem, 
    deleteProblem, getProblemById, getAllProblem,
    allSolvedProblembyUser, problemSubmissions};