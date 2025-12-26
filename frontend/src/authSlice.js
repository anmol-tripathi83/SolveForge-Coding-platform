import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axiosClient from './utils/axiosClient'
import toast from 'react-hot-toast';

export const registerUser = createAsyncThunk(    // It retunrs promise which is handled at below
    'auth/register',
    async (userData, { rejectWithValue }) => {
        try {
            const response =  await axiosClient.post('/user/register', userData);   // call to backend
            toast.success(response.data.message);
            return response.data.user;
        } catch (error) {
            toast.error(error.response?.data?.message);
            return rejectWithValue({
                message: error.response?.data?.message || "Signup Failed",
                status: error.response?.status || 500,
            });
        }
    }
);

export const loginUser = createAsyncThunk(
    'auth/login',
    async (credentials, { rejectWithValue }) => {
        try {
            const response = await axiosClient.post('/user/login', credentials);
            toast.success(response.data.message);
            return response.data.user;
        } catch (error) {
            toast.error(error.response?.data?.message);
            return rejectWithValue({
                message: error.response?.data?.message || "Login failed",
                status: error.response?.status || 500,
            });
        }
    }
);

export const checkAuth = createAsyncThunk(
    'auth/check',
    async (_, { rejectWithValue }) => {
        try {
            const { data } = await axiosClient.get('/user/checkAuth');
            return data.user;
        } catch (error) {
            return rejectWithValue({
                message: error.response?.data?.message || "Authentication failed",
                status: error.response?.status || 500,
            });
        }
    }
);

export const logoutUser = createAsyncThunk(
    'auth/logout',
    async (_, { rejectWithValue }) => {
        try {
            const response = await axiosClient.post('/user/logout');
            toast.success(response.data.message);
            return null;
        } catch (error) {
            toast.error(error.response?.data?.message);
            return rejectWithValue({
                message: error.response?.data?.message || "Logout failed",
                status: error.response?.status || 500,
            });
        }
    }
);

const authSlice = createSlice({
    name: 'auth',
    initialState: {
        user: null,
        isAuthenticated: false,
        loading: false,
        error: null
    },
    reducers: {},
    extraReducers: (builder) => {      // we are adding extrareducer becasue we have to call for request to outside
        builder
        // Register User Cases
        .addCase(registerUser.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
        .addCase(registerUser.fulfilled, (state, action) => {
            state.loading = false;
            state.isAuthenticated = !!action.payload;
            state.user = action.payload;
        })
        .addCase(registerUser.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload?.message || 'Something went wrong';
            state.isAuthenticated = false;
            state.user = null;
        })
    
        // Login User Cases
        .addCase(loginUser.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
        .addCase(loginUser.fulfilled, (state, action) => {
            state.loading = false;
            state.isAuthenticated = !!action.payload;
            state.user = action.payload;
        })
        .addCase(loginUser.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload?.message || 'Something went wrong';
            state.isAuthenticated = false;
            state.user = null;
        })
    
        // Check Auth Cases
        .addCase(checkAuth.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
        .addCase(checkAuth.fulfilled, (state, action) => {
            state.loading = false;
            state.isAuthenticated = !!action.payload;
            state.user = action.payload;
        })
        .addCase(checkAuth.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload?.message || 'Something went wrong';
            state.isAuthenticated = false;
            state.user = null;
        })
    
        // Logout User Cases
        .addCase(logoutUser.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
        .addCase(logoutUser.fulfilled, (state) => {
            state.loading = false;
            state.user = null;
            state.isAuthenticated = false;
            state.error = null;
        })
        .addCase(logoutUser.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload?.message || 'Something went wrong';
            state.isAuthenticated = false;
            state.user = null;
        });
    }
});

export default authSlice.reducer;