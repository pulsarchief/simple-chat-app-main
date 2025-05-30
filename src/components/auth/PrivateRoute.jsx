import React, { useContext } from "react";
import { Redirect, Route } from "react-router-dom";
import { AuthContext } from "./AuthProvider";

const PrivateRoute = ({ component: RouteComponent, ...rest }) => {
    const auth = useContext(AuthContext);

    if (!auth) {
        console.error(
            "AuthContext is undefined. Make sure AuthProvider is wrapping the application."
        );
        return (
            <div className="h-screen flex items-center justify-center bg-gray-50">
                <div className="text-red-600">Authentication Error</div>
            </div>
        );
    }

    const { currentUser } = auth;

    return (
        <Route
            {...rest}
            render={routeProps => {
                if (currentUser === null) {
                    return <Redirect to="/login" />;
                }

                if (currentUser === undefined) {
                    return (
                        <div className="h-screen flex items-center justify-center bg-gray-50">
                            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                        </div>
                    );
                }

                return <RouteComponent {...routeProps} />;
            }}
        />
    );
};

export default PrivateRoute;
