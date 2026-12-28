import { useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/authContext.js";

const withAuth = (WrappedComponent) => {
    const AuthComponent = (props) => {
        const router = useNavigate();
        const { isAuthenticated } = useContext(AuthContext);

        useEffect(() => {
            if (!isAuthenticated) {
                router("/auth");
            }
        }, [isAuthenticated, router]);

        return isAuthenticated ? <WrappedComponent {...props} /> : null;
    }

    return AuthComponent;
}

export default withAuth;