const axios = require('axios');

// Map language names to Piston configurations
const getLanguageId = (lang) => {
  const languageMap = {
    "cpp": { pistonLang: "cpp", version: "10.2.0" },
    "java": { pistonLang: "java", version: "15.0.2" },
    "javascript": { pistonLang: "javascript", version: "18.15.0" },
    "python": { pistonLang: "python", version: "3.10.0" },
    "c": { pistonLang: "c", version: "10.2.0" }
  };
  
  const config = languageMap[lang.toLowerCase()];
  if (!config) {
    throw new Error(`Language "${lang}" is not supported`);
  }
  
  return config;
};

// Execute code with given test cases thus act as a batch submission although unlike judge0, piston api runs each testcases one by one not in batches  
// Execute code with given test cases thus act as a batch submission although unlike judge0, piston api runs each testcases one by one not in batches  
const executeCodeWithTestCases = async (completeCode, languageConfig, testCases) => {
  const results = [];
  
  for (const testCase of testCases) {
    try {
      // Prepare payload for Piston API
      let fileName = `main.${languageConfig.pistonLang}`;
      let code = completeCode;
      
      // Special handling for Java
      if (languageConfig.pistonLang === 'java') {
        const classNameMatch = completeCode.match(/public\s+class\s+(\w+)/);
        if (classNameMatch) {
          fileName = `${classNameMatch[1]}.java`;
        } else {
          // Wrap code in a Main class if no class defined
          code = `public class Main {\n${completeCode}\n}`;
          fileName = 'Main.java';
        }
      }
      
      const payload = {
        language: languageConfig.pistonLang,
        version: languageConfig.version,
        files: [{
          name: fileName,
          content: code
        }],
        stdin: testCase.input || '',
        args: [],
        compile_timeout: 10000,
        run_timeout: 5000,
        compile_memory_limit: -1,
        run_memory_limit: -1
      };
      
      // Call Piston API
      const response = await axios.post(
        'https://emkc.org/api/v2/piston/execute',
        payload,
        {
          headers: { 'Content-Type': 'application/json' },
          timeout: 15000
        }
      );
      
      const result = response.data;

      // EXTRACT ACTUAL TIME AND MEMORY FROM PISTON RESPONSE
      // Time is in seconds as string, convert to milliseconds for display
      const runTime = parseFloat(result.run.time) || 0;
      const compileTime = parseFloat(result.compile?.time) || 0;
      const totalTime = (runTime + compileTime) * 1000; // Convert to ms
      
      // Memory is in bytes, convert to KB
      const runMemory = result.run.memory || 0;
      const compileMemory = result.compile?.memory || 0;
      const totalMemory = Math.max(runMemory, compileMemory) / 1024; // Convert to KB
      
      // Initialize variables
      let testPassed = false;
      let errorMessage = '';
      let status_id = 8; // Default to internal error
      
      // Check for compilation errors first (compile object exists and has error)
      if (result.compile && result.compile.code !== 0) {
        // Compilation error
        status_id = 6;
        errorMessage = result.compile.stderr || 'Compile time error occurred';
      }
      // Check if execution was successful (code 0 and no signal)
      else if (result.run.code === 0 && !result.run.signal) {
        // Execution successful, now check output
        const actualOutput = result.run.stdout ? result.run.stdout.trim() : '';
        const expectedOutput = testCase.output ? testCase.output.trim() : '';
        
        if (actualOutput === expectedOutput) {
          status_id = 3; // Accepted
          testPassed = true;
        } else {
          status_id = 4; // Wrong Answer
          errorMessage = `Expected: "${expectedOutput}", Got: "${actualOutput}"`;
        }
      }
      // Check for time limit exceeded (signal)
      else if (result.run.signal === 'SIGKILL' || result.run.signal === 'SIGTERM') {
        status_id = 5; // Time Limit Exceeded
        errorMessage = 'Time Limit Exceeded';
      }
      // Check for runtime error (non-zero exit code but no signal)
      else if (result.run.code !== 0) {
        status_id = 7; // Runtime Error
        errorMessage = result.run.stderr || 'Runtime error occurred';
      }
      // Default to internal error (shouldn't happen if above cases are exhaustive)
      else {
        status_id = 8; // Internal Piston API Error
        errorMessage = 'Unknown error occurred during execution';
      }
      
      // For debugging
      console.log(`Test case result: status_id=${status_id}, passed=${testPassed}, error=${errorMessage}`);
      
      results.push({
        passed: testPassed,
        output: result.run.stdout ? result.run.stdout.trim() : '',
        error: errorMessage,
        time: totalTime.toFixed(2),   // Format as milliseconds
        memory: totalMemory.toFixed(0),   // Format as KB
        status_id: status_id
      });
      
    } catch (error) {
      console.error(`Execution failed with error: ${error.message}`);
      results.push({
        passed: false,
        output: '',
        error: `Execution failed: ${error.message}`,
        time: '0.00',   // random time - in ms
        memory: '0',    // KB
        status_id: 8    // Internal Piston API Error
      });
    }
  }
  return results;
};

// Batch execution function: It runs all the visible testcases with completecode and return the result
const submitBatch = async (completeCode, languageConfig, testCases) => {
    const executionResults = await executeCodeWithTestCases(completeCode, languageConfig, testCases);
    console.log(executionResults);

    // Just return the results in a format that matches our check
    return executionResults.map(result => ({
      status_id: result.passed ? 3 : result.status_id, // 3 = success, 4 = wrong, 5--> TLE, 6->compile-timeerror, 7->Run time error, 8->Internal piston api error
      passed: result.passed,
      error: result.error,
      time: result.time,
      memory: result.memory
    }));
};


module.exports = { getLanguageId, submitBatch };