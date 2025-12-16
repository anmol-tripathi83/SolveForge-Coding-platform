const axios = require('axios');

// Map language names to Piston configurations
const getLanguageId = (lang) => {
  const languageMap = {
    "c++": { pistonLang: "cpp", version: "10.2.0" },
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
      
      // Check if execution was successful
      const executionSuccess = result.run.code === 0 && !result.run.signal;
      
      // Compare output if execution was successful
      let testPassed = false;
      let errorMessage = '';
      
      if (executionSuccess) {
        const actualOutput = result.run.stdout ? result.run.stdout.trim() : '';
        const expectedOutput = testCase.output ? testCase.output.trim() : '';
        testPassed = actualOutput === expectedOutput;
        
        if (!testPassed) {
          errorMessage = `Expected: "${expectedOutput}", Got: "${actualOutput}"`;
        }
      } else {
        errorMessage = result.run.stderr || 'Runtime error occurred';
      }
      
      results.push({
        passed: testPassed && executionSuccess,
        output: result.run.stdout || '',
        error: errorMessage,
        time: result.run.time || '0.00',
        memory: result.run.memory || 0
      });
      
    } catch (error) {
      results.push({
        passed: false,
        output: '',
        error: `Execution failed: ${error.message}`,
        time: '0.00',
        memory: 0
      });
    }
  }
  
  return results;
};

// Batch execution function: It runs all the visible testcases with completecode and return the result
const submitBatch = async (completeCode, languageConfig, testCases) => {
    const executionResults = await executeCodeWithTestCases(completeCode, languageConfig, testCases);

    // Just return the results in a format that matches our check
    return executionResults.map(result => ({
      status_id: result.passed ? 3 : 4, // 3 = success, 4 = failure
      passed: result.passed,
      error: result.error
    }));
};


module.exports = { getLanguageId, submitBatch };