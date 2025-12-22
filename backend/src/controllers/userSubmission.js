const Problem = require("../models/problem");
const Submission = require("../models/submission");
const {getLanguageId, submitBatch} = require("../utils/problemUtility");

// Function to finally execute the submitted code by the user with hidden test cases 
const submitCode = async (req,res)=>{
    try{
        const userId = req.user._id;
        if(!userId) return res.status(400).send("User is not authenticated");

        const problemId = req.params.id;

        let {code, language} = req.body;
        if(!code || !problemId || !language) 
            return res.status(400).send("Some field missing");

        // Fetch the problem from database
        const problem =  await Problem.findById(problemId);

        // We are storing the submitted code once as a pending status and when it got passed or failed we only need to change its status, and other remaining fields
        const submittedResult = await Submission.create({
            userId,
            problemId,
            code,
            language,
            status:'pending',
            testCasesTotal: problem.hiddenTestCases.length
        });

        // # Now need to submit code to piston API to get the result
        // Get Piston configuration for the language
        const languageConfig = getLanguageId(language);

        console.log(`Testing ${language} solution with ${problem.hiddenTestCases.length} hidden test cases...`);

        // Execute the solution against all test cases
        const batchResults = await submitBatch(code, languageConfig, problem.hiddenTestCases);
        // console.log(batchResults);
        
        // submittedResult ko update karo
        let testCasesPassed = 0;
        let runtime = 0;
        let memory = 0;
        let status = 'accepted';
        let errorMessage = null;

        for(const test of batchResults){
            if(test.status_id==3){
                testCasesPassed++;
                runtime = runtime+parseFloat(test.time);
                memory = Math.max(memory, parseInt(test.memory));
            }else{
                if(test.status_id===4) status = 'wrong';
                else if (test.status_id === 5) status = 'tle';
                else if(test.status_id == 6) status = 'compile time error';
                else if(test.status_id == 7) status = "run time error";
                else status = 'error'

                errorMessage = test.error
            }
        }

        // Store the result in Database in Submission
        submittedResult.status   = status;
        submittedResult.testCasesPassed = testCasesPassed;
        submittedResult.errorMessage = errorMessage;
        submittedResult.runtime = runtime;
        submittedResult.memory = memory;

        await submittedResult.save();

        // Now add the logic to update solvedProvlems count by particular user 
        // logic is that: we insert problemId in userSchema's problemSolved array , if it is correctly solved by user and not present there
        if(status === 'accepted' && !req.user.problemSolved.includes(problemId)){
            req.user.problemSolved.push(problemId);
            await req.user.save();
        }


        const accepted = (status == 'accepted');

        res.status(201).json({
            message: "Solution is submitted successfully",
            accepted,
            totalTestCases: submittedResult.testCasesTotal,
            passedTestCases: testCasesPassed,
            runtime,
            memory
        });
    }
    catch(err){
        res.status(500).send("Internal Server Error "+ err);
    }

}

// function to run the submitted code by the user with visible testcases
const runCode = async(req,res)=>{
    try{
        const userId = req.user._id;
        if(!userId) return res.status(400).send("User is not authenticated");

        const problemId = req.params.id;

        const {code, language} = req.body;
        if(!code || !problemId || !language) 
            return res.status(400).send("Some field missing");

        // Fetch the problem from database
        const problem =  await Problem.findById(problemId);

        // # Now need to run submiited code from piston API to get the result
        // Get Piston configuration for the language
        const languageConfig = getLanguageId(language);

        console.log(`Testing ${language} solution with ${problem.visibleTestCases.length} visible test cases...`);

        // Execute the solution against all visible test cases
        const batchResults = await submitBatch(code, languageConfig, problem.visibleTestCases);
        // console.log(batchResults);

        let testCasesPassed = 0;
        let runtime = 0;
        let memory = 0;
        let status = "accepted";
        let errorMessage = null;


        for(const test of batchResults){
            if(test.status_id==3){
                testCasesPassed++;
                runtime = runtime+parseFloat(test.time);
                memory = Math.max(memory, parseInt(test.memory));
            }else{
                if(test.status_id===4) status = 'wrong';
                else if (test.status_id === 5) status = 'tle';
                else if(test.status_id == 6) status = 'compile time error';
                else if(test.status_id == 7) status = "run time error";
                else status = 'error'

                errorMessage = test.error
            }
        }

        const accepted = (status == 'accepted');

        res.status(201).json({
            message: "Solution is executed successfully",
            success: accepted,
            testCases: batchResults,
            runtime,
            memory
        });
    }
    catch(err){
        res.status(500).send("Internal Server Error "+ err);
    }
}

module.exports = {submitCode, runCode};
