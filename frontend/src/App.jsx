import {Routes, Route, Navigate} from "react-router";   // react-router-dom is now merged to react router
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Homepage from "./pages/Homepage";
import { checkAuth } from "./authSlice";    // import the checkAuth action and to dispatch it import isedispatch hook as well
import { useDispatch, useSelector} from "react-redux"; 
import { useEffect } from "react";

function App(){
    
    const {isAuthenticated} = useSelector((state) => state.auth); //this is way to access the state of auth slice, auth is slice name  i.e state.auth return the initialState
    const dispatch = useDispatch();

    useEffect(() =>{   // It is used to track whether till token expire user is already loggedin or not
      dispatch(checkAuth());
    }, [dispatch]);      // if there is no even empty arr then this call again and again but if empty arr then it is called once at start, andother best way is to use const val which not chnage then that time it run only once 
    
    return(
    <>
      <Routes>
        <Route path="/" element={isAuthenticated ? <Homepage/>: <Navigate to="/signup" />}></Route>    {/** Navigate is used for routing navigation */}
        <Route path="/login" element={isAuthenticated ? <Navigate to="/" /> : <Login/>}></Route>
        <Route path="/signup" element={isAuthenticated? <Navigate to="/" /> : <Signup/>}></Route>
      </Routes>
    </>
    )
}

export default App;