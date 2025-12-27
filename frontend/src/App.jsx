import {Routes, Route, Navigate} from "react-router";   // react-router-dom is now merged to react router
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Homepage from "./pages/Homepage";
import { checkAuth } from "./authSlice";    // import the checkAuth action and to dispatch it import isedispatch hook as well
import { useDispatch, useSelector} from "react-redux"; 
import { useEffect } from "react";
import AdminPanel from "./pages/AdminPanel";
import ProblemPage from "./pages/ProblemPage";
import AdminCreate from "./components/AdminCreate";
import AdminDelete from "./components/AdminDelete";
import AdminUpdate from "./components/AdminUpdate";
import AdminVideo from "./components/AdminVideo";
import AdminUpload from "./components/AdminUpload";
import { Toaster } from 'react-hot-toast';
import { initializeTheme } from "./themeSlice";

function App(){
    
    const {isAuthenticated, loading, user} = useSelector((state) => state.auth); //this is way to access the state of auth slice, auth is slice name  i.e state.auth return the initialState
    const dispatch = useDispatch();

    useEffect(() =>{   // It is used to track whether till token expire user is already loggedin or not [run at last]
      dispatch(checkAuth());
    }, [dispatch]);      // if there is no even empty arr then this call again and again but if empty arr then it is called once at start, andother best way is to use const val which not chnage then that time it run only once
    

    // Applied light and dark theme
    const ThemeInitializer = () => {
        const dispatch = useDispatch();

        useEffect(() => {
          dispatch(initializeTheme());
        }, [dispatch]);

        return null;
    };


    if (loading) {
        return <div className="min-h-screen flex items-center justify-center">
          <span className="loading loading-spinner loading-lg"></span>
        </div>;
    }
    
    return(
    <>
      <ThemeInitializer />
      <Routes>

        <Route path="/" element={isAuthenticated ? <Homepage/>: <Navigate to="/signup" />}></Route>    {/** Navigate is used for routing navigation */}
        <Route path="/login" element={isAuthenticated ? <Navigate to="/" /> : <Login/>}></Route>
        <Route path="/signup" element={isAuthenticated? <Navigate to="/" /> : <Signup/>}></Route>

        
        <Route path="/admin" element={isAuthenticated && user?.role === 'admin' ? <AdminPanel /> : <Navigate to="/" />} />
        <Route path="/admin/create" element={isAuthenticated && user?.role === 'admin' ? <AdminCreate /> : <Navigate to="/" />} />
        <Route path="/admin/delete" element={isAuthenticated && user?.role === 'admin' ? <AdminDelete /> : <Navigate to="/" />} />
        <Route path="admin/update" element={isAuthenticated && user?.role === 'admin' ? <AdminUpdate /> : <Navigate to="/" />} />

        <Route path="/admin/video" element={isAuthenticated && user?.role === 'admin' ? <AdminVideo/> : <Navigate to="/" />} />
        <Route path="/admin/upload/:problemId" element={isAuthenticated && user?.role === 'admin' ? <AdminUpload /> : <Navigate to="/" />} />


        <Route path="/problem/:problemId" element={<ProblemPage/>}></Route>
      </Routes>

      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            borderRadius: '10px',
            padding: '12px 16px',
          },
          success: {
            iconTheme: {
              primary: '#16A34A',
              secondary: '#FFFFFF',
            },
          },
          error: {
            iconTheme: {
              primary: '#DC2626',
              secondary: '#FFFFFF',
            },
          },
          loading: {
            iconTheme: {
              primary: '#3B82F6',
              secondary: '#FFFFFF',
            },
          },
        }}
      />
    </>
    )
}

export default App;