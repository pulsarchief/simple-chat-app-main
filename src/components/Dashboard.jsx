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
        <div className="min-h-screen bg-gray-50">
            <Navbar
                currentUser={currentUser}
                history={props.history}
            />

            <div className="container mx-auto px-4 py-8">
                <div className="max-w-4xl mx-auto">
                    <div className="bg-white rounded-lg shadow-lg p-6">
                        <h1 className="text-gray-800 text-3xl font-bold mb-6 text-center">
                            Chat<span className="text-blue-500">Rooms</span>
                        </h1>

                        <div className="mb-6">
                            <label className="block text-gray-700 mb-2">
                                Search Room:
                                <input
                                    onChange={e =>
                                        setSearchText(e.target.value)
                                    }
                                    placeholder="Search Room"
                                    className="w-full mt-1 bg-gray-50 text-gray-700 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-200"
                                />
                            </label>
                        </div>

                        <div className="bg-gray-50 rounded-lg p-4 min-h-[400px] max-h-[600px] overflow-y-auto border border-gray-200">
                            {loading ? (
                                <div className="text-center text-gray-500">
                                    Loading rooms...
                                </div>
                            ) : error ? (
                                <div className="text-center text-red-500">
                                    {error}
                                </div>
                            ) : rooms.length < 1 ? (
                                <div className="text-center text-gray-500">
                                    {searchText
                                        ? "No rooms found matching your search."
                                        : "There are no rooms right now."}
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

                        <div className="mt-4 text-center text-gray-500 text-sm">
                            Note: Rooms are deleted after 24 hours.
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default withRouter(Dashboard);
