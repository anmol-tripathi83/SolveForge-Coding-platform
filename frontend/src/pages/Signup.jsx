import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';   // neeed to resolve zod using hookresolver
import { z } from 'zod';
import { useDispatch, useSelector } from 'react-redux';
import { NavLink, useNavigate } from 'react-router';
import {registerUser} from '../authSlice';
import { useEffect, useState } from 'react';
import {Eye,EyeOff,User,Mail,Lock,ArrowRight,AlertCircle,Loader2,Code} from 'lucide-react';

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
    <div className="min-h-screen flex items-center justify-center p-4 bg-linear-to-br from-gray-900 to-slate-900">
      <div className="card w-full max-w-md bg-gray-800 border border-gray-700 shadow-2xl">
        <div className="card-body p-8">
          {/* Header with Logo */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-linear-to-r from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg">
                <Code className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-linear-to-r from-cyan-400 to-blue-500">
                SolveForge
              </h2>
            </div>
            <p className="text-gray-400 text-sm">Start your coding journey with us</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* First Name Field */}
            <div className="form-control">
              <label className="label">
                <span className="label-text text-gray-300 font-medium flex items-center gap-2">
                  <User className="w-4 h-4" />
                  First Name
                </span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="John"
                  className={`input input-bordered w-full pl-10 bg-gray-700 border-gray-600 text-white placeholder-gray-500 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 ${
                    errors.firstName ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''
                  }`}
                  {...register('firstName')}
                />
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
              </div>
              {errors.firstName && (
                <div className="mt-2 flex items-center gap-2 text-sm text-red-400">
                  <AlertCircle className="w-4 h-4" />
                  <span>{errors.firstName.message}</span>
                </div>
              )}
            </div>

            {/* Email Field */}
            <div className="form-control">
              <label className="label">
                <span className="label-text text-gray-300 font-medium flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Email
                </span>
              </label>
              <div className="relative">
                <input
                  type="email"
                  placeholder="john@example.com"
                  className={`input input-bordered w-full pl-10 bg-gray-700 border-gray-600 text-white placeholder-gray-500 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 ${
                    errors.emailId ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''
                  }`}
                  {...register('emailId')}
                />
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
              </div>
              {errors.emailId && (
                <div className="mt-2 flex items-center gap-2 text-sm text-red-400">
                  <AlertCircle className="w-4 h-4" />
                  <span>{errors.emailId.message}</span>
                </div>
              )}
            </div>

            {/* Password Field */}
            <div className="form-control">
              <label className="label">
                <span className="label-text text-gray-300 font-medium flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  Password
                </span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className={`input input-bordered w-full pl-10 pr-12 bg-gray-700 border-gray-600 text-white placeholder-gray-500 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 ${
                    errors.password ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''
                  }`}
                  {...register('password')}
                />
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5 text-gray-400 hover:text-gray-300" />
                  ) : (
                    <Eye className="w-5 h-5 text-gray-400 hover:text-gray-300" />
                  )}
                </button>
              </div>
              {errors.password && (
                <div className="mt-2 flex items-center gap-2 text-sm text-red-400">
                  <AlertCircle className="w-4 h-4" />
                  <span>{errors.password.message}</span>
                </div>
              )}
              <div className="mt-2 text-xs text-gray-500">
                Password must be at least 8 characters with uppercase, lowercase, number, and special character
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button
                type="submit"
                className={`w-full btn btn-lg bg-linear-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 border-0 text-white font-semibold ${
                  loading ? 'loading' : ''
                }`}
                disabled={loading}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Creating Account...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    Create Account
                    <ArrowRight className="w-5 h-5" />
                  </span>
                )}
              </button>
            </div>
          </form>

          {/* Login Redirect */}
          <div className="divider my-6 text-gray-600">or</div>
          <div className="text-center">
            <p className="text-gray-400">
              Already have an account?{' '}
              <NavLink
                to="/login"
                className="text-cyan-400 hover:text-cyan-300 font-medium hover:underline transition-colors"
              >
                Sign in
              </NavLink>
            </p>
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