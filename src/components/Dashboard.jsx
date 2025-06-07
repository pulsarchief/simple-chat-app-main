import React, { useContext, useEffect, useState } from "react";
import { withRouter } from "react-router-dom";
import {
    db,
    collection,
    query,
    orderBy,
    where,
    onSnapshot
} from "../firebaseConfig";
import { AuthContext } from "./auth/AuthProvider";
import Navbar from "./parts/Navbar";
import Room from "./parts/Room";

function Dashboard(props) {
    const { currentUser } = useContext(AuthContext);
    const [rooms, setRooms] = useState([]);
    const [searchText, setSearchText] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!currentUser) {
            console.log("No current user, redirecting to login");
            props.history.push("/login");
            return;
        }

        console.log("Setting up rooms listener for user:", currentUser.uid);
        try {
            const roomsRef = collection(db, "Rooms");
            let q;

            if (searchText === "") {
                q = query(roomsRef, orderBy("createdAt", "desc"));
            } else {
                q = query(
                    roomsRef,
                    where("roomName", ">=", searchText),
                    where("roomName", "<", searchText + "z"),
                    orderBy("roomName")
                );
            }

            console.log("Executing query:", q);
            const unsubscribe = onSnapshot(
                q,
                querySnapshot => {
                    console.log(
                        "Received snapshot with",
                        querySnapshot.size,
                        "rooms"
                    );
                    const roomsTemp = [];
                    querySnapshot.forEach(doc => {
                        roomsTemp.push({ ...doc.data(), id: doc.id });
                    });
                    setRooms(roomsTemp);
                    setLoading(false);
                },
                error => {
                    console.error("Error fetching rooms:", error);
                    setError("Failed to load rooms. Please try again.");
                    setLoading(false);
                }
            );

            return () => {
                console.log("Cleaning up rooms listener");
                unsubscribe();
            };
        } catch (error) {
            console.error("Error setting up rooms listener:", error);
            setError("Failed to load rooms. Please try again.");
            setLoading(false);
        }
    }, [searchText, currentUser, props.history]);

    if (!currentUser) {
        console.log("No current user, not rendering dashboard");
        return null;
    }

    console.log("Rendering dashboard with", rooms.length, "rooms");

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
            <Navbar
                currentUser={currentUser}
                history={props.history}
            />

            <div className="container mx-auto px-4 py-8">
                <div className="max-w-4xl mx-auto">
                    {/* Header Section */}
                    <div className="text-center mb-8">
                        <div className="inline-block p-3 rounded-full bg-blue-100 mb-4">
                            <svg
                                className="w-8 h-8 text-blue-600"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24">
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                                />
                            </svg>
                        </div>
                        <h1 className="text-4xl font-bold text-gray-800 mb-2">
                            Chat<span className="text-blue-600">Hub</span>
                        </h1>
                        <p className="text-gray-600">
                            Join existing rooms or create your own
                        </p>
                    </div>

                    {/* Main Content */}
                    <div className="bg-white rounded-2xl shadow-xl p-8">
                        {/* Search Section */}
                        <div className="mb-8">
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <svg
                                        className="h-5 w-5 text-gray-400"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24">
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                                        />
                                    </svg>
                                </div>
                                <input
                                    onChange={e =>
                                        setSearchText(e.target.value)
                                    }
                                    placeholder="Search for rooms..."
                                    className="w-full pl-10 pr-4 py-3 bg-gray-50 text-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-200 transition duration-200"
                                />
                            </div>
                        </div>

                        {/* Rooms List */}
                        <div className="bg-gray-50 rounded-xl p-6 min-h-[400px] max-h-[600px] overflow-y-auto border border-gray-200">
                            {loading ? (
                                <div className="flex items-center justify-center h-40">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                                </div>
                            ) : error ? (
                                <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
                                    <div className="flex">
                                        <div className="flex-shrink-0">
                                            <svg
                                                className="h-5 w-5 text-red-500"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24">
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth="2"
                                                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                                />
                                            </svg>
                                        </div>
                                        <div className="ml-3">
                                            <p className="text-sm text-red-700">
                                                {error}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ) : rooms.length < 1 ? (
                                <div className="text-center py-12">
                                    <svg
                                        className="mx-auto h-12 w-12 text-gray-400"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24">
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                                        />
                                    </svg>
                                    <h3 className="mt-2 text-sm font-medium text-gray-900">
                                        No rooms found
                                    </h3>
                                    <p className="mt-1 text-sm text-gray-500">
                                        {searchText
                                            ? "No rooms match your search criteria."
                                            : "Get started by creating a new room."}
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {rooms.map(room => (
                                        <Room
                                            uid={currentUser.uid}
                                            key={room.id}
                                            query={room}
                                            history={props.history}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Footer Note */}
                        <div className="mt-6 flex items-center justify-center text-sm text-gray-500">
                            <svg
                                className="h-5 w-5 mr-2"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24">
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                            </svg>
                            Rooms are automatically deleted after 24 hours
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default withRouter(Dashboard);
