import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

export type UserRole = "buyer" | "seller";

// Matches the `user` object returned by the backend's sendTokenResponse
export interface User {
    id: string;
    email: string;
    contact?: string; // not set for Google accounts
    fullname: string;
    role: UserRole;
}

interface AuthState {
    user: User | null;
    loading: boolean;
    error: string | null;
    // true once we've asked the backend (GET /auth/me) whether someone is signed in
    sessionChecked: boolean;
}

const initialState: AuthState = {
    user: null,
    loading: false,
    error: null,
    sessionChecked: false,
};

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        setUser: (state, action: PayloadAction<User | null>) => {
            state.user = action.payload;
        },
        setLoading: (state, action: PayloadAction<boolean>) => {
            state.loading = action.payload;
        },
        setError: (state, action: PayloadAction<string | null>) => {
            state.error = action.payload;
        },
        setSessionChecked: (state, action: PayloadAction<boolean>) => {
            state.sessionChecked = action.payload;
        },
    },
});

export const { setUser, setLoading, setError, setSessionChecked } = authSlice.actions;

export default authSlice.reducer;
