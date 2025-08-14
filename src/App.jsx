import { useEffect } from "react";
import {
    BrowserRouter as Router,
    Route,
    Switch,
    Redirect
} from "react-router-dom";
import {
    db,
    collection,
    query,
    where,
    getDocs,
    deleteDoc,
    Timestamp,
    updateDoc
} from "./firebaseConfig";
import Login from "./components/Login.jsx";
import Dashboard from "./components/Dashboard.jsx";
import Chatroom from "./components/Chatroom.jsx";
import Profile from "./components/Profile.jsx";
import PrivateRoute from "./components/auth/PrivateRoute.jsx";
import { AuthProvider } from "./components/auth/AuthProvider.jsx";

function App() {
    const MINUTE_MS = 60000;

    useEffect(() => {
        const interval = setInterval(async () => {
            try {
                // Delete rooms created after 24 hours
                const yesterday = Timestamp.fromMillis(
                    Date.now() - 24 * 60 * 60 * 1000
                );
                const roomsQuery = query(
                    collection(db, "Rooms"),
                    where("createdAt", "<", yesterday)
                );
                const roomsSnapshot = await getDocs(roomsQuery);

                // Process each expired room
                for (const roomDoc of roomsSnapshot.docs) {
                    try {
                        // Delete all messages in the room
                        const messagesQuery = collection(
                            db,
                            "Rooms",
                            roomDoc.id,
                            "Conversation"
                        );
                        const messagesSnapshot = await getDocs(messagesQuery);
                        const messageDeletions = messagesSnapshot.docs.map(
                            doc => deleteDoc(doc.ref)
                        );
                        await Promise.all(messageDeletions);

                        // Delete all users in the room
                        const usersQuery = collection(
                            db,
                            "Rooms",
                            roomDoc.id,
                            "Users"
                        );
                        const usersSnapshot = await getDocs(usersQuery);
                        const userDeletions = usersSnapshot.docs.map(doc =>
                            deleteDoc(doc.ref)
                        );
                        await Promise.all(userDeletions);

                        // Finally delete the room itself
                        await deleteDoc(roomDoc.ref);

                        console.log(
                            `Successfully cleaned up room: ${roomDoc.id}`
                        );
                    } catch (error) {
                        console.error(
                            `Error cleaning up room ${roomDoc.id}:`,
                            error
                        );
                    }
                }

                // Delete messages sent after 10 mins
                const after10Mins = Timestamp.fromMillis(
                    Date.now() - 10 * 60 * 1000
                );
                const allRoomsSnapshot = await getDocs(collection(db, "Rooms"));
                allRoomsSnapshot.forEach(async roomDoc => {
                    const messagesQuery = query(
                        collection(db, "Rooms", roomDoc.id, "Conversation"),
                        where("sentAt", "<", after10Mins)
                    );
                    const messagesSnapshot = await getDocs(messagesQuery);
                    messagesSnapshot.forEach(doc => {
                        deleteDoc(doc.ref);
                    });
                });

                // Delete all users in a room if there are no activity for 15 mins
                const after15Mins = Timestamp.fromMillis(
                    Date.now() - 15 * 60 * 1000
                );
                const inactiveRoomsQuery = query(
                    collection(db, "Rooms"),
                    where("latestMessageSent", "<", after15Mins)
                );
                const inactiveRoomsSnapshot = await getDocs(inactiveRoomsQuery);

                // Process each inactive room
                for (const roomDoc of inactiveRoomsSnapshot.docs) {
                    try {
                        const usersQuery = collection(
                            db,
                            "Rooms",
                            roomDoc.id,
                            "Users"
                        );
                        const usersSnapshot = await getDocs(usersQuery);

                        // Delete all users in parallel
                        const userDeletions = usersSnapshot.docs.map(doc =>
                            deleteDoc(doc.ref).catch(error => {
                                console.error(
                                    `Error deleting user ${doc.id} from room ${roomDoc.id}:`,
                                    error
                                );
                                return null; // Continue with other deletions even if one fails
                            })
                        );

                        await Promise.all(userDeletions);
                        console.log(
                            `Successfully cleaned up users from inactive room: ${roomDoc.id}`
                        );

                        // Update room's user count to 0
                        await updateDoc(roomDoc.ref, {
                            userCount: 0
                        });
                    } catch (error) {
                        console.error(
                            `Error cleaning up users from room ${roomDoc.id}:`,
                            error
                        );
                    }
                }
            } catch (error) {
                console.error("Error in cleanup interval:", error);
            }
        }, MINUTE_MS);

        return () => clearInterval(interval);
    }, []);

    return (
        <Router>
            <AuthProvider>
                <Switch>
                    <Route
                        path="/login"
                        component={Login}
                        exact={true}
                    />
                    <PrivateRoute
                        path="/dashboard"
                        component={Dashboard}
                        exact={true}
                    />
                    <PrivateRoute
                        path="/chatroom/:roomId"
                        component={Chatroom}
                        exact={true}
                    />
                    <PrivateRoute
                        path="/profile"
                        component={Profile}
                        exact={true}
                    />
                    <Route
                        path="/"
                        exact>
                        <Redirect to="/dashboard" />
                    </Route>
                    <Route path="*">
                        <Redirect to="/dashboard" />
                    </Route>
                </Switch>
            </AuthProvider>
        </Router>
    );
}

export default App;
