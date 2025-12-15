const axios = require('axios');

// function to get the language ID
const getLanguageId = (lang)=>{
    const language = {
        "c++":54,
        "java":62,
        "javascript":63
    }
    return language[lang.toLowerCase()];
}

// function to submit the batch testcases to get the result  
const submitBatch = async (submissions)=>{
  const options = {
    method: 'POST',
    url: 'https://judge0-ce.p.rapidapi.com/submissions/batch',
    params: {
      base64_encoded: 'false'
    },
    headers: {
      'x-rapidapi-key': 'ab99c6ec42mshfd636ec7c6687efp1b9043jsna684835b0591',
      'x-rapidapi-host': 'judge0-ce.p.rapidapi.com',
      'Content-Type': 'application/json'
    },
    data: {
      submissions
    }
  };

  async function fetchData() {
    try {
      const response = await axios.request(options);
      return response.data;
    } catch (error) {
      console.error("error due to api:",error);
    }
  }

  return await fetchData();
}


const waiting = async(timer)=>{
  setTimeout(()=>{
    return 1;
  },timer);
}

// function to get the actual result using tokens which is the op of submitBatch function
// resultToken: ["db54881d-bcf5-4c7b-a2e3-d33fe7e25de7","ecc52a9b-ea80-4a00-ad50-4ab6cc3bb2a1","1b35ec3b-5776-48ef-b646-d5522bdeb2cc"]
const submitToken = async(resultToken)=>{
    const options = {
        method: 'GET',
        url: 'https://judge0-ce.p.rapidapi.com/submissions/batch',
        params: {
          tokens: resultToken.join(","),       // It expects string joined with commas 
          base64_encoded: 'false',
          fields: '*'
        },
        headers: {
          'x-rapidapi-key': 'ab99c6ec42mshfd636ec7c6687efp1b9043jsna684835b0591',
          'x-rapidapi-host': 'judge0-ce.p.rapidapi.com'
        }
    };

    async function fetchData() {
        try {
          const response = await axios.request(options);
          return response.data;
        } catch (error) {
          console.error(error);
        }
    }


    while(true){
        const result =  await fetchData();

        const IsResultObtained =  result.submissions.every((r)=>r.status_id>2);  // 1 for in queue, 2 for processing=>need to check again and again, 3 for success and 4 for wrong and >4 for errors

        if(IsResultObtained)
          return result.submissions;

        await waiting(1000);   // waiting for 1 sec
    }
}

module.exports = {getLanguageId,submitBatch,submitToken};