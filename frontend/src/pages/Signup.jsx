import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';   // neeed to resolve zod using hookresolver
import { z } from 'zod';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router';
import {registerUser} from '../authSlice';
import { useEffect } from 'react';

{/** Although there is functionality to add validation using react hook form but it is complex to use so to make it simple we use ZOD */}
// Schema validation for signup page
const signupSchema = z.object({
    firstName: z.string().min(3, "First Name should be atleast 3 character"),
    emailId: z.string().email("Invalid Email"),
    password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    // can apply strong password validation
    // .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    // .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    // .regex(/[0-9]/, "Password must contain at least one number")
    // .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character"),
});

// zod
function Signup(){
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { isAuthenticated, loading, error } = useSelector((state) => state.auth);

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
        <div className="min-h-screen flex items-center justify-center p-4"> {/* Centering container */}
        <div className="card w-96 bg-base-100 shadow-xl"> {/* Existing card styling */}
            <div className="card-body">
                <h2 className="card-title justify-center text-3xl">SolveForge</h2> {/* Centered title */}
                <form onSubmit={handleSubmit(onSubmit)}>
                    {/* Existing form fields */}
                    <div className="form-control">
                        <label className="label mb-1">
                            <span className="label-text">First Name</span>
                        </label>
                        {/* 'firstName' here is key and its value be which we enter */}
                        <input
                            type="text"
                            placeholder="John"
                            className={`input input-bordered ${errors.firstName && 'input-error'}`}
                            {...register('firstName')}
                        />
                        {errors.firstName && (
                            <span className="text-error">{errors.firstName.message}</span>
                        )}
                    </div>

                    <div className="form-control  mt-4">
                        <label className="label mb-1">
                            <span className="label-text">Email</span>
                        </label>
                        <input
                            type="email"
                            placeholder="john@example.com"
                            className={`input input-bordered ${errors.emailId && 'input-error'}`}
                            {...register('emailId')}
                        />
                        {errors.emailId && (
                            <span className="text-error">{errors.emailId.message}</span>
                        )}
                    </div>

                    <div className="form-control mt-4">
                        <label className="label mb-1">
                            <span className="label-text">Password</span>
                        </label>
                        <input
                            type="password"
                            placeholder="••••••••"
                            className={`input input-bordered ${errors.password && 'input-error'}`}
                            {...register('password')}
                        />
                        {errors.password && (
                            <span className="text-error">{errors.password.message}</span>
                        )}
                    </div>

                    <div className="form-control mt-6 flex justify-center">
                        <button
                            type="submit"
                            className="btn btn-primary"
                        >
                            Sign Up
                        </button>
                    </div>
                </form>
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