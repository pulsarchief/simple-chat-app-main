import React, { useEffect, useState } from "react";
import {
    db,
    collection,
    doc,
    setDoc,
    getDocs,
    serverTimestamp
} from "./../../firebaseConfig";
import { useLocation } from "react-router-dom";

const Room = props => {
    const { uid, query: roomQuery, history } = props;
    const [users, setUsers] = useState([]);
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const location = useLocation();

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const usersRef = collection(db, "Rooms", roomQuery.id, "Users");
                const querySnapshot = await getDocs(usersRef);
                const usersList = [];
                querySnapshot.forEach(doc => {
                    usersList.push(doc.id);
                });
                setUsers(usersList);
            } catch (error) {
                console.error("Error fetching users:", error);
                setError("Failed to fetch room users");
            }
        };

        fetchUsers();
    }, [roomQuery.id]);

    const joinRoom = async () => {
        try {
            setIsLoading(true);
            // Add user to the room's Users collection
            const userRef = doc(db, "Rooms", roomQuery.id, "Users", uid);

            await setDoc(userRef, {
                joinedAt: serverTimestamp(),
                userName: roomQuery.userName || "Anonymous"
            });

            // Navigate to the chatroom
            history.push(`/chatroom/${roomQuery.id}`);
        } catch (error) {
            console.error("Error joining room:", error);
            setError("Failed to join room. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 p-4 mb-4">
            <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-gray-900 truncate">
                        {roomQuery.roomName}
                    </h3>
                    <div className="mt-1 flex items-center text-sm text-gray-500">
                        <svg
                            className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor">
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                            />
                        </svg>
                        <span>
                            {users.length}{" "}
                            {users.length === 1 ? "Person" : "People"}
                        </span>
                    </div>
                </div>

                <div className="ml-4 flex-shrink-0">
                    {error ? (
                        <div className="text-red-500 text-sm bg-red-50 px-3 py-1 rounded-md">
                            {error}
                        </div>
                    ) : roomQuery.requirePassword ? (
                        <button
                            onClick={() =>
                                history.push(`/chatroom/${roomQuery.id}`)
                            }
                            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200">
                            <svg
                                className="h-5 w-5 mr-2"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor">
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
                                />
                            </svg>
                            Join
                        </button>
                    ) : (
                        <button
                            onClick={joinRoom}
                            disabled={isLoading}
                            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed">
                            {isLoading ? (
                                <>
                                    <svg
                                        className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                                        fill="none"
                                        viewBox="0 0 24 24">
                                        <circle
                                            className="opacity-25"
                                            cx="12"
                                            cy="12"
                                            r="10"
                                            stroke="currentColor"
                                            strokeWidth="4"></circle>
                                        <path
                                            className="opacity-75"
                                            fill="currentColor"
                                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Joining...
                                </>
                            ) : (
                                <>
                                    <svg
                                        className="h-5 w-5 mr-2"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor">
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
                                        />
                                    </svg>
                                    Join
                                </>
                            )}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Room;
