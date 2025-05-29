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
    Timestamp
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
                roomsSnapshot.forEach(doc => {
                    deleteDoc(doc.ref);
                });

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
                inactiveRoomsSnapshot.forEach(async roomDoc => {
                    const usersQuery = collection(
                        db,
                        "Rooms",
                        roomDoc.id,
                        "Users"
                    );
                    const usersSnapshot = await getDocs(usersQuery);
                    usersSnapshot.forEach(doc => {
                        deleteDoc(doc.ref);
                    });
                });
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
