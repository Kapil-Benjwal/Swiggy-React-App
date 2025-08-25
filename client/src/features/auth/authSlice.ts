import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../lib/api'

type User = { id: string; email: string; role: 'ADMIN' | 'SUPERVISOR' | 'OPERATOR' | 'VIEWER'; fullName: string }
type AuthState = { token?: string; user?: User; status: 'idle' | 'loading' | 'failed' }

const initialState: AuthState = { status: 'idle' }

export const login = createAsyncThunk('auth/login', async (payload: { email: string; password: string }) => {
  const { data } = await api.post('/auth/login', payload)
  return data as { token: string; user: User }
})

const slice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.token = undefined
      state.user = undefined
      state.status = 'idle'
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = 'idle'
        state.token = action.payload.token
        state.user = action.payload.user
      })
      .addCase(login.rejected, (state) => {
        state.status = 'failed'
      })
  },
})

export const { logout } = slice.actions
export default slice.reducer

