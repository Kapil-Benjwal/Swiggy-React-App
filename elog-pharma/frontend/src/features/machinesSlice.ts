import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { api } from '../api';

export type Machine = { id: string; code: string; name: string; location: string; isActive: boolean };
type State = { items: Machine[]; loading: boolean; error: string | null };
const initialState: State = { items: [], loading: false, error: null };

export const fetchMachines = createAsyncThunk('machines/fetch', async () => {
	const res = await api.get<Machine[]>('/machines');
	return res.data;
});

const slice = createSlice({
	name: 'machines',
	initialState,
	reducers: {},
	extraReducers: builder => {
		builder
			.addCase(fetchMachines.pending, state => { state.loading = true; state.error = null; })
			.addCase(fetchMachines.fulfilled, (state, action: PayloadAction<Machine[]>) => { state.loading = false; state.items = action.payload; })
			.addCase(fetchMachines.rejected, (state, action) => { state.loading = false; state.error = action.error.message || 'Failed to load machines'; });
	}
});

export default slice.reducer;
