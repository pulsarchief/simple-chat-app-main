import { useContext } from "react";
import { AuthContext } from "./auth/AuthProvider";
import { auth } from "./../firebaseConfig";
import { signOut } from "firebase/auth";
import { useHistory } from "react-router-dom";
import Navbar from "./parts/Navbar";

export default function Profile(props) {
    const { currentUser } = useContext(AuthContext);
    const history = useHistory();

    const handleSignOut = async () => {
        try {
            await signOut(auth);
            history.push("/");
        } catch (error) {
            console.log("Error signing out:", error);
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
            <Navbar
                currentUser={currentUser}
                history={props.history}
                profile={true}
            />

            <div className="max-w-md mx-auto bg-gray-800 rounded-lg shadow-lg p-8">
                <div className="text-center">
                    <div className="h-24 w-24 rounded-full bg-gray-500 flex items-center justify-center text-white text-4xl mx-auto mb-4">
                        {currentUser?.email?.[0].toUpperCase()}
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-2">
                        {currentUser?.email}
                    </h2>
                    <p className="text-gray-400 mb-6">
                        Member since {currentUser?.metadata.creationTime}
                    </p>
                    <button
                        onClick={handleSignOut}
                        className="w-full bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2">
                        Sign Out
                    </button>
                </div>
            </div>
        </div>
    );
}
