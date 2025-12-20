import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';   // neeed to resolve zod using hookresolver
import { z } from 'zod';
import { useDispatch, useSelector } from 'react-redux';
import { NavLink, useNavigate } from 'react-router';
import {registerUser} from '../authSlice';
import { useEffect, useState } from 'react';

{/** Although there is functionality to add validation using react hook form but it is complex to use so to make it simple we use ZOD */}
// Schema validation for signup page
const signupSchema = z.object({
    firstName: z.string().min(3, "First Name should be atleast 3 character"),
    emailId: z.string().email("Invalid Email"),
    password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")    // can apply strong password validation
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number")
    .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character"),
});

// zod
function Signup(){
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { isAuthenticated, loading } = useSelector((state) => state.auth);
    const [showPassword, setShowPassword] = useState(false);   // to add the functionality of eye for password


    {/**register function returns an oject which is spreading out by spread op */}
    const {register, handleSubmit, formState: { errors }} = useForm({ resolver: zodResolver(signupSchema) });

    useEffect(() => {
    if (isAuthenticated) {
      navigate('/');     // here navigation is diff from Navigation in app.jsx bec it only navigate the path 
    }
  }, [isAuthenticated, navigate]);   
 
    const onSubmit = (data) => {   // data is object => {email: "anmol@gmail.com", firstName: "Anmol", password: "********"}
        // console.log(data)
        // Backend data ko send kar dena chaiye?
        dispatch(registerUser(data));
    }

    return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-base-200"> {/* Added a light bg for contrast */}
        <div className="card w-110 bg-base-100 shadow-xl">
            <div className="card-body">
                <h2 className="card-title justify-center text-3xl mb-6">SolveForge</h2> {/* Added mb-6 for spacing */}
                <form onSubmit={handleSubmit(onSubmit)}>
                    {/* First Name Field */}
                    <div className="form-control">
                        <label className="label">
                            <span className="label-text">First Name</span>
                        </label>
                        <input
                            type="text"
                            placeholder="John"
                            className={`input input-bordered w-full ${errors.firstName ? 'input-error' : ''}`} 
                            {...register('firstName')}
                        />
                        {errors.firstName && (
                            <span className="text-error text-sm mt-1">{errors.firstName.message}</span>
                        )}
                    </div>

                    {/* Email Field */}
                    <div className="form-control mt-4">
                        <label className="label">
                            <span className="label-text">Email</span>
                        </label>
                        <input
                            type="email"
                            placeholder="john@example.com"
                            className={`input input-bordered w-full ${errors.emailId ? 'input-error' : ''}`} // Ensure w-full for consistency
                            {...register('emailId')}
                        />
                        {errors.emailId && (
                            <span className="text-error text-sm mt-1">{errors.emailId.message}</span>
                        )}
                    </div>

                    {/* Password Field with Toggle */}
                    <div className="form-control mt-4">
                        <label className="label">
                            <span className="label-text">Password</span>
                        </label>
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="••••••••"
                                // Added pr-10 (padding-right) to make space for the button
                                className={`input input-bordered w-full pr-10 ${errors.password ? 'input-error' : ''}`}
                                {...register('password')}
                            />
                            <button
                                type="button"
                                className="absolute top-1/2 right-3 transform -translate-y-1/2 text-gray-500 hover:text-gray-700" // Added transform for better centering, styling
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={showPassword ? "Hide password" : "Show password"} // Accessibility
                            >
                                {showPassword ? (
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                    </svg>
                                ) : (
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                    </svg>
                                )}
                            </button>
                        </div>
                        {errors.password && (
                            <span className="text-error text-sm mt-1">{errors.password.message}</span>
                        )}
                    </div>

                    {/* Submit Button */}
                    <div className="form-control mt-8 flex justify-center"> 
                        <button
                            type="submit"
                            className={`btn btn-primary ${loading ? 'loading' : ''}`}
                            disabled={loading}
                        >
                            {loading ? 'Signing Up...' : 'Sign Up'}
                        </button>
                    </div>
                </form>

                {/* Login Redirect */}
                <div className="text-center mt-6"> {/* Increased mt for spacing */}
                    <span className="text-sm">
                        Already have an account?{' '}
                    <NavLink to="/login" className="link link-primary">
                        Login
                    </NavLink>
                    </span>
                </div>
            </div>
        </div>
    </div>
    );
}

export default Signup;








/* We can apply this way but in this case validation need to apply by ourself and to manage big form become difficult but if we use useForm() hook, to handle form data become easy.
import { useEffect, useState } from "react"

function Signup(){
    const [name,setName] = useState('');
    const [email,setEmail] = useState('');
    const [password,setPassword] = useState('');
   
    const handleSubmit = (e)=>{
        e.preventDefault();
        console.log(name,email,password);
        
        // validation

        // Form ko submit kar denge
        // Backend submit
    }

    return(
        <form onSubmit={handleSubmit} className="min-h-screen flex flex-col justify-center items-center gap-y-3 ">
          <input type="text" name="firstName" value={name} placeholder="Enter Your FirstName" onChange={(e)=>setName(e.target.value)}></input>
          <input type="email" value={email} placeholder="Enter Your Email" onChange={(e)=>setEmail(e.target.value)}></input>
          <input type="password" value={password} placeholder="Enter Your Password" onChange={(e)=>setPassword(e.target.value)}></input>
          <button type="submit">Submit</button>   // It triggers onsubmit of form 
        </form>
    )
}
*/