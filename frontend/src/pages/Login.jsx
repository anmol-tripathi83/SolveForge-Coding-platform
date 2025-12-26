import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, NavLink } from 'react-router';
import {loginUser} from "../authSlice"
import { useEffect, useState } from 'react';
import {Eye,EyeOff,Mail,Lock,ArrowRight,Loader2,AlertCircle,Code} from 'lucide-react';
import toast from 'react-hot-toast';

const loginSchema = z.object({
    emailId: z.string().email("Invalid Email"),
    password: z.string().min(8, "Password is to weak")
});

function Login() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { isAuthenticated, loading } = useSelector((state) => state.auth);

    const [showPassword, setShowPassword] = useState(false);

    const { register, handleSubmit,
        formState: { errors } } = useForm({ resolver: zodResolver(loginSchema) });

    useEffect(() => {
        if (isAuthenticated) {
        navigate('/');
        }
    }, [isAuthenticated, navigate]);    // preffered one const val rakh do so navigate is used

    const onSubmit = (data) => {
      dispatch(loginUser(data));
    };

    return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-linear-to-br from-gray-900 to-slate-900">
      <div className="card w-full max-w-md bg-gray-800 border border-gray-700 shadow-2xl">
        <div className="card-body p-8">
          {/* Header with Logo */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-linear-to-r from-green-500 to-emerald-600 flex items-center justify-center shadow-lg">
                <Code className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-linear-to-r from-green-400 to-emerald-500">
                SolveForge
              </h2>
            </div>
            <p className="text-gray-400 text-sm">Welcome back! Continue your coding journey</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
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
                  className={`input input-bordered w-full pl-10 bg-gray-700 border-gray-600 text-white placeholder-gray-500 focus:border-green-500 focus:ring-1 focus:ring-green-500 ${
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
                  className={`input input-bordered w-full pl-10 pr-12 bg-gray-700 border-gray-600 text-white placeholder-gray-500 focus:border-green-500 focus:ring-1 focus:ring-green-500 ${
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
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                className={`w-full btn btn-lg bg-linear-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 border-0 text-white font-semibold ${
                  loading ? 'loading' : ''
                }`}
                disabled={loading}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Signing in...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    Sign In
                    <ArrowRight className="w-5 h-5" />
                  </span>
                )}
              </button>
            </div>
          </form>

          {/* Sign Up Redirect */}
          <div className="divider my-6 text-gray-600">or</div>
          <div className="text-center">
            <p className="text-gray-400">
              Don't have an account?{' '}
              <NavLink
                to="/signup"
                className="text-green-400 hover:text-green-300 font-medium hover:underline transition-colors"
              >
                Create account
              </NavLink>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;