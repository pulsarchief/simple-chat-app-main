import React, { useContext } from 'react';
import { Redirect, Route } from 'react-router-dom';
import { AuthContext } from './AuthProvider';

const PrivateRoute = ({ component: RouteComponent, ...rest }) => {
    const { currentUser } = useContext(AuthContext);
    
    console.log('PrivateRoute - currentUser:', currentUser);
    
    return (
        <Route 
            {...rest}
            render={routeProps => {
                console.log('PrivateRoute - rendering route:', rest.path);
                
                if (currentUser === null) {
                    console.log('PrivateRoute - redirecting to login (no user)');
                    return <Redirect to="/login" />;
                }
                
                if (currentUser === undefined) {
                    console.log('PrivateRoute - showing loading state');
                    return (
                        <div className="h-screen flex items-center justify-center bg-gray-900">
                            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                        </div>
                    );
                }
                
                console.log('PrivateRoute - rendering protected component');
                return <RouteComponent {...routeProps} />;
            }}
        />
    );
};

export default PrivateRoute;
