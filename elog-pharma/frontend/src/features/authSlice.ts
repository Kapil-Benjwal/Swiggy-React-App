import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { api } from '../api';

type User = { id: string; email: string; fullName: string; role: string };
type AuthState = { token: string | null; user: User | null; loading: boolean; error: string | null };

const initialState: AuthState = { token: null, user: null, loading: false, error: null };

export const login = createAsyncThunk('auth/login', async (payload: { email: string; password: string }) => {
	const res = await api.post('/auth/login', payload);
	return res.data as { token: string; user: User };
});

const slice = createSlice({
	name: 'auth',
	initialState,
	reducers: {
		logout(state) {
			state.token = null;
			state.user = null;
			localStorage.removeItem('token');
		}
	},
	extraReducers: builder => {
		builder
			.addCase(login.pending, state => { state.loading = true; state.error = null; })
			.addCase(login.fulfilled, (state, action: PayloadAction<{ token: string; user: User }>) => {
				state.loading = false; state.user = action.payload.user; state.token = action.payload.token;
				localStorage.setItem('token', action.payload.token);
			})
			.addCase(login.rejected, (state, action) => { state.loading = false; state.error = action.error.message || 'Login failed'; });
	}
});

export const { logout } = slice.actions;
export default slice.reducer;
