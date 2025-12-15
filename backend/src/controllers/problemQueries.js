const Problem = require("../models/problem");
const {getLanguageId, submitBatch, submitToken} = require("../utils/problemUtility");

const createProblem = async (req,res)=>{
    const {title, description, difficulty, tags,
        visibleTestCases, hiddenTestCases, startCode,
        referenceSolution, problemCreator
    } = req.body;

    try{
        // Iterate over the reference soln 
        for(const {language, completeCode} of referenceSolution){
            // get the language ID
            const languageId = getLanguageId(language);    // to get the language ID
              
            // I am creating Batch(group of testcases) submission and then give it to the judgO
            const submissions = visibleTestCases.map((testcases)=>({
                source_code:completeCode,
                language_id: languageId,
                stdin: testcases.input,
                expected_output: testcases.output
            }));

            const submitResult = await submitBatch(submissions);
            // console.log(submitResult);

            const resultToken = submitResult.map((value)=> value.token);    // submitResult have tokens count equal to testcases
            // it looks like this => ["db54881d-bcf5-4c7b-a2e3-d33fe7e25de7","ecc52a9b-ea80-4a00-ad50-4ab6cc3bb2a1","1b35ec3b-5776-48ef-b646-d5522bdeb2cc"]
            
            const testResult = await submitToken(resultToken);    // testResult comes when statusId pf all testcases > 2
            //  console.log(testResult);

            for(const test of testResult){
              if(test.status_id!= 3){       // if not 3 that means either wrong or error
                return res.status(400).send("Error Occured");
              }
            }
        }

        // We can store it in our DB
        const userProblem =  await Problem.create({
            ...req.body,
            problemCreator: req.user._id          // admin middleware saves user in req obj
        });

        res.status(201).send("Problem Saved Successfully");
    }
    catch(err){
        res.status(400).send("Error: "+err);
    }
}

module.exports = createProblem;
  