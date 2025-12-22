import {Routes, Route, Navigate} from "react-router";   // react-router-dom is now merged to react router
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Homepage from "./pages/Homepage";
import { checkAuth } from "./authSlice";    // import the checkAuth action and to dispatch it import isedispatch hook as well
import { useDispatch, useSelector} from "react-redux"; 
import { useEffect } from "react";
import AdminPanel from "./pages/AdminPanel";
import ProblemPage from "./pages/ProblemPage";

function App(){
    
    const {isAuthenticated, loading, user} = useSelector((state) => state.auth); //this is way to access the state of auth slice, auth is slice name  i.e state.auth return the initialState
    const dispatch = useDispatch();

    useEffect(() =>{   // It is used to track whether till token expire user is already loggedin or not [run at last]
      dispatch(checkAuth());
    }, [dispatch]);      // if there is no even empty arr then this call again and again but if empty arr then it is called once at start, andother best way is to use const val which not chnage then that time it run only once 


    if (loading) {
        return <div className="min-h-screen flex items-center justify-center">
          <span className="loading loading-spinner loading-lg"></span>
        </div>;
    }
    
    return(
    <>
      <Routes>
        <Route path="/" element={isAuthenticated ? <Homepage/>: <Navigate to="/signup" />}></Route>    {/** Navigate is used for routing navigation */}
        <Route path="/login" element={isAuthenticated ? <Navigate to="/" /> : <Login/>}></Route>
        <Route path="/signup" element={isAuthenticated? <Navigate to="/" /> : <Signup/>}></Route>

        <Route path="/admin" element={<AdminPanel/>}></Route>
        {/* <Route path="/admin" element={isAuthenticated && user?.role === 'admin' ? <AdminPanel/> : <Navigate to="/" />}></Route>       * Naviagate to used instead of <HomePage/> because navigate navigate you to that page without refressing[because store got empty therefore it doesnt go to admin page althout at last it is autenticated when useEffect will run]  */}

        <Route path="/problem/:problemId" element={<ProblemPage/>}></Route>
      </Routes>
    </>
    )
}

export default App;