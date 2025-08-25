import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../lib/api'

export type Machine = { id: string; name: string; code: string; location?: string; isActive: boolean }
type State = { items: Machine[]; status: 'idle' | 'loading' | 'failed' }
const initialState: State = { items: [], status: 'idle' }

export const fetchMachines = createAsyncThunk('machines/fetchAll', async () => {
  const { data } = await api.get('/machines')
  return data as Machine[]
})

export const createMachine = createAsyncThunk('machines/create', async (payload: { name: string; code: string; location?: string }) => {
  const { data } = await api.post('/machines', payload)
  return data as Machine
})

const slice = createSlice({
  name: 'machines',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMachines.pending, (state) => { state.status = 'loading' })
      .addCase(fetchMachines.fulfilled, (state, action) => { state.status = 'idle'; state.items = action.payload })
      .addCase(fetchMachines.rejected, (state) => { state.status = 'failed' })
      .addCase(createMachine.fulfilled, (state, action) => { state.items.unshift(action.payload) })
  },
})

export default slice.reducer

