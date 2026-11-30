import { useCallback } from "react";
import { useAppDispatch, useAppSelector } from "../../../app/hooks";
import { setError, setLoading, setSessionChecked, setUser } from "../state/auth.slice";
import type { User, UserRole } from "../state/auth.slice";
import {
    getErrorMessage,
    getMe,
    loginUser,
    logoutUser,
    registerUser,
} from "../services/auth.api";

export const useAuth = () => {
    const dispatch = useAppDispatch();
    const { user, loading, error, sessionChecked } = useAppSelector((state) => state.auth);

    // Shared flow: loading on, clear old error, call the API, store user or error
    async function run(request: () => Promise<User>): Promise<boolean> {
        dispatch(setLoading(true));
        dispatch(setError(null));

        try {
            const data = await request();
            dispatch(setUser(data));
            return true;
        } catch (err) {
            dispatch(setError(getErrorMessage(err)));
            return false;
        } finally {
            dispatch(setLoading(false));
        }
    }

    // Returns true when the account was created, false when it failed
    function handleRegister(
        email: string,
        contact: string,
        password: string,
        fullname: string,
        role: UserRole = "buyer",
    ): Promise<boolean> {
        return run(() => registerUser({ email, contact, password, fullname, role }));
    }

    // Returns true when signed in, false when it failed
    function handleLogin(email: string, password: string): Promise<boolean> {
        return run(() => loginUser({ email, password }));
    }

    // Signs out on the server (clears the cookie) and forgets the user
    async function handleLogout(): Promise<void> {
        try {
            await logoutUser();
        } finally {
            dispatch(setUser(null));
        }
    }

    // On app start: ask the backend who is signed in (cookie). 401 just means "guest".
    const restoreSession = useCallback(async () => {
        try {
            dispatch(setUser(await getMe()));
        } catch {
            dispatch(setUser(null));
        } finally {
            dispatch(setSessionChecked(true));
        }
    }, [dispatch]);

    // Call when a page opens so an error from another page doesn't linger
    const clearError = useCallback(() => {
        dispatch(setError(null));
    }, [dispatch]);

    return {
        user,
        loading,
        error,
        sessionChecked,
        handleRegister,
        handleLogin,
        handleLogout,
        restoreSession,
        clearError,
    };
};
