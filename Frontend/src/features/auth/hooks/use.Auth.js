import { useContext } from "react";
import { AuthContext } from "../auth.context";
import { register, login, logout } from "../services/auth.api";

export const useAuth = () => {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }

    const { user, setUser, loader, setLoader } = context;

    const handlelogin = async ({ email, password }) => {
        setLoader(true);
        try {
            const data = await login({ email, password });
            if (data?.user) {
                setUser(data.user);
            }
            return data;
        } finally {
            setLoader(false);
        }
    };

    const handleregister = async ({ username, email, password }) => {
        setLoader(true);
        try {
            const data = await register({ username, email, password });
            if (data?.user) {
                setUser(data.user);
            }
            return data;
        } finally {
            setLoader(false);
        }
    };

    const handlelogout = async () => {
        setLoader(true);
        try {
            await logout();
            setUser(null);
        } finally {
            setLoader(false);
        }
    };

    return {
        user,
        loader,
        handlelogin,
        handlelogout,
        handleregister
    };
};
