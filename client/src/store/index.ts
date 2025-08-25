import { configureStore } from '@reduxjs/toolkit'
import authReducer from '../features/auth/authSlice'
import machinesReducer from '../features/machines/machinesSlice'
import logsReducer from '../features/logs/logsSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    machines: machinesReducer,
    logs: logsReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

