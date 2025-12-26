import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../authSlice';
import themeReducer from '../themeSlice';

export const reduxStore = configureStore({
  reducer: {
    auth: authReducer,    // slice ka name : reducer ka name
    theme: themeReducer
  }
});

