import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { api } from '../api';

export type Cleaning = {
	id: string;
	machineId: string;
	startedAt: string;
	completedAt: string;
	cleaningMethod: string;
	detergentsUsed: string;
	status: 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'REJECTED';
	comments?: string;
};

type State = { items: Cleaning[]; loading: boolean; error: string | null };
const initialState: State = { items: [], loading: false, error: null };

export const fetchCleanings = createAsyncThunk('cleanings/fetch', async () => {
	const res = await api.get<Cleaning[]>('/cleanings');
	return res.data;
});

const slice = createSlice({
	name: 'cleanings',
	initialState,
	reducers: {},
	extraReducers: builder => {
		builder
			.addCase(fetchCleanings.pending, state => { state.loading = true; state.error = null; })
			.addCase(fetchCleanings.fulfilled, (state, action: PayloadAction<Cleaning[]>) => { state.loading = false; state.items = action.payload; })
			.addCase(fetchCleanings.rejected, (state, action) => { state.loading = false; state.error = action.error.message || 'Failed to load cleanings'; });
	}
});

export default slice.reducer;
