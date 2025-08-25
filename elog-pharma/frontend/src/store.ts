import { configureStore } from '@reduxjs/toolkit';
import authReducer from './features/authSlice';
import machinesReducer from './features/machinesSlice';
import cleaningsReducer from './features/cleaningsSlice';

export const store = configureStore({
	reducer: {
		auth: authReducer,
		machines: machinesReducer,
		cleanings: cleaningsReducer,
	},
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
