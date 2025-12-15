const {getLanguageId, submitBatch} = require("../utils/problemUtility");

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
      }
    }
    catch(err){

    }
}




// submission arr would look like this -  batch submission
// const submissions = [
//     {
//       "language_id": 46,
//       "source_code": "echo hello from Bash",
//       stdin:23,
//       expected_output:43,
//     },
//     {
//       "language_id": 123456789,
//       "source_code": "print(\"hello from Python\")"
//     },
//     {
//       "language_id": 72,
//       "source_code": ""
//     }
//   ]