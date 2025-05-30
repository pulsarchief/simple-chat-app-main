import React, { useContext, useState } from "react";
import { Redirect, withRouter } from "react-router-dom";
import { auth } from "./../firebaseConfig";
import {
    signInAnonymously,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword
} from "firebase/auth";
import { AuthContext } from "./auth/AuthProvider";

function Login(props) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isSignUp, setIsSignUp] = useState(false);
    const [error, setError] = useState("");

    const handleSignIn = async e => {
        e.preventDefault();
        setError("");
        try {
            if (isSignUp) {
                await createUserWithEmailAndPassword(auth, email, password);
            } else {
                await signInWithEmailAndPassword(auth, email, password);
            }
            props.history.push("/");
        } catch (error) {
            setError(error.message);
            document.getElementById("displayError").style.display = "block";
            console.error("Auth error:", error);
        }
    };

    const handleGuestSignIn = async () => {
        try {
            await signInAnonymously(auth);
            props.history.push("/");
        } catch (error) {
            setError(error.message);
            document.getElementById("displayError").style.display = "block";
            console.error("Auth error:", error);
        }
    };

    const { currentUser } = useContext(AuthContext);

    if (currentUser) {
        return <Redirect to="/" />;
    }

    return (
        <div className="h-screen bg-gray-50 flex flex-wrap content-center justify-center">
            <div className="w-64">
                <div className="bg-white text-center shadow-md rounded px-8 pt-6 pb-3 mb-1">
                    <h1 className="text-gray-800 text-3xl font-bold">
                        Chat<span className="text-blue-600">Room</span>
                    </h1>
                    <small className="text-gray-600">
                        Your online chatting website
                    </small>

                    <hr className="mt-1 mb-3" />

                    <h2 className="font-medium mb-3 text-gray-700">
                        {isSignUp ? "Create Account" : "Login"}
                    </h2>

                    <form onSubmit={handleSignIn}>
                        <div className="mb-3">
                            <input
                                type="email"
                                placeholder="Email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                className="w-full px-3 py-2 border rounded text-gray-700 focus:outline-none focus:border-blue-500"
                                required
                            />
                        </div>
                        <div className="mb-3">
                            <input
                                type="password"
                                placeholder="Password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                className="w-full px-3 py-2 border rounded text-gray-700 focus:outline-none focus:border-blue-500"
                                required
                            />
                        </div>
                        <button
                            type="submit"
                            className="w-full bg-blue-600 rounded hover:bg-blue-700 text-white font-bold py-2 px-4 focus:outline-none focus:shadow-outline">
                            {isSignUp ? "Sign Up" : "Sign In"}
                        </button>
                    </form>

                    <div className="mt-3">
                        <button
                            type="button"
                            onClick={() => setIsSignUp(!isSignUp)}
                            className="text-sm text-blue-600 hover:text-blue-800">
                            {isSignUp
                                ? "Already have an account? Sign In"
                                : "Don't have an account? Sign Up"}
                        </button>
                    </div>

                    <hr className="mt-3 mb-3" />

                    <button
                        type="button"
                        onClick={handleGuestSignIn}
                        className="w-full bg-gray-200 rounded hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 focus:outline-none focus:shadow-outline">
                        Continue as Guest
                    </button>
                </div>
                <footer>
                    <p className="text-gray-600 text-center text-sm">
                        Made by Priyanshu Kumar
                    </p>

                    {/* Error Message */}
                    <p
                        id="displayError"
                        className="text-center text-xs text-red-600 mt-8 hidden">
                        {error}
                    </p>
                </footer>
            </div>
        </div>
    );
}

export default withRouter(Login);
