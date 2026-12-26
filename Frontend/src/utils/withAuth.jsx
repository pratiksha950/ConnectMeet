import { useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";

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