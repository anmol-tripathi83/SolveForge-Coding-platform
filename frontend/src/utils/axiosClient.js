import axios from "axios"

const axiosClient =  axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',    
    withCredentials: true,    // attack cookie with each request
    headers: {     // the data which we are sending is of json format
        'Content-Type': 'application/json'
    }
});


export default axiosClient;

