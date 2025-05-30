import React, { useContext, useEffect, useRef, useState } from "react";
import {
    db,
    collection,
    doc,
    getDoc,
    getDocs,
    addDoc,
    deleteDoc,
    updateDoc,
    serverTimestamp,
    onSnapshot,
    query,
    orderBy,
    setDoc
} from "./../firebaseConfig";
import { AuthContext } from "./auth/AuthProvider";
import Message from "./parts/Message";
import RoomInfoModal from "./parts/RoomInfoModal";
import RoomPasswordModal from "./parts/RoomPasswordModal";
import { useParams } from "react-router-dom";
import Navbar from "./parts/Navbar";

function Chatroom(props) {
    const { currentUser } = useContext(AuthContext);
    const [messages, setMessages] = useState([]);
    const [roomInfo, setRoomInfo] = useState(null);
    const [openInfo, setOpenInfo] = useState(false);
    const { roomId } = useParams();
    const bottomRef = useRef(null);
    const [isNotAuthenticated, setIsNotAuthenticated] = useState(false);
    const [tempAuth, setTempAuth] = useState(false);
    const cancelButtonRef = useRef(null);

    useEffect(() => {
        // Set up real-time listener for messages
        const roomRef = doc(db, "Rooms", roomId);
        const conversationRef = collection(roomRef, "Conversation");
        const q = query(conversationRef, orderBy("sentAt", "asc"));

        const unsubscribe = onSnapshot(
            q,
            snapshot => {
                const messagesList = [];
                snapshot.forEach(doc => {
                    messagesList.push({
                        id: doc.id,
                        ...doc.data()
                    });
                });
                setMessages(messagesList);

                // Scroll to bottom when new messages arrive
                setTimeout(() => {
                    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
                }, 100);
            },
            error => {
                console.error("Error listening to messages:", error);
            }
        );

        // Clean up listener on unmount
        return () => unsubscribe();
    }, [roomId]);

    useEffect(() => {
        const fetchRoomInfo = async () => {
            try {
                const roomRef = doc(db, "Rooms", roomId);
                const roomDoc = await getDoc(roomRef);
                if (roomDoc.exists()) {
                    setRoomInfo(roomDoc.data());
                }
            } catch (error) {
                console.error("Error fetching room info:", error);
            }
        };

        fetchRoomInfo();
    }, [roomId]);

    useEffect(() => {
        // Show Room passwordModal if needed
        if (roomInfo?.requirePassword) {
            setIsNotAuthenticated(true);
        } else {
            setIsNotAuthenticated(false);
        }
    }, [roomInfo?.requirePassword]);

    useEffect(() => {
        // Handle authentication modal
        setTempAuth(isNotAuthenticated);

        // Show/hide loading
        setTimeout(() => {
            const pageCover = document.getElementById("pageCover");
            if (pageCover) {
                pageCover.style.display = tempAuth ? "block" : "none";
            }
        }, 700);
    }, [isNotAuthenticated, tempAuth]);

    const handleSendMessage = async event => {
        event.preventDefault();
        const messageInput = event.target.elements.message;
        if (!messageInput.value.trim()) return;

        if (!currentUser) {
            alert("You must be logged in to send messages");
            return;
        }

        try {
            console.log("Attempting to send message...");
            console.log("Room ID:", roomId);
            console.log("Current User:", currentUser.uid);

            const roomRef = doc(db, "Rooms", roomId);
            const conversationRef = collection(roomRef, "Conversation");

            // First verify the room exists
            const roomDoc = await getDoc(roomRef);
            if (!roomDoc.exists()) {
                throw new Error("Room does not exist");
            }

            // Ensure user is in the room's Users collection
            const userRef = doc(db, "Rooms", roomId, "Users", currentUser.uid);
            const userDoc = await getDoc(userRef);

            if (!userDoc.exists()) {
                // Add user to the room if they're not already in it
                await setDoc(userRef, {
                    joinedAt: serverTimestamp(),
                    userName: currentUser.email || "Anonymous"
                });

                // Update room's user count
                const currentCount = roomDoc.data().userCount || 0;
                await updateDoc(roomRef, {
                    userCount: currentCount + 1
                });
            }

            // Add message to conversation
            const messageData = {
                message: messageInput.value,
                sentBy: currentUser.uid,
                sentAt: serverTimestamp(),
                userName: currentUser.email || "Anonymous"
            };

            console.log("Sending message with data:", messageData);
            const messageRef = await addDoc(conversationRef, messageData);
            console.log("Message sent successfully with ID:", messageRef.id);

            // Update room's latest message
            await updateDoc(roomRef, {
                latestMessageSent: serverTimestamp(),
                latestMessage: messageInput.value
            });

            // Clear input
            messageInput.value = "";
        } catch (error) {
            console.error("Error sending message:", error);
            console.error("Error details:", {
                code: error.code,
                message: error.message,
                stack: error.stack
            });
            alert(`Failed to send message: ${error.message}`);
        }
    };

    const handleLeaveRoom = async () => {
        try {
            // Remove user from room's Users collection
            const userRef = doc(db, "Rooms", roomId, "Users", currentUser.uid);
            await deleteDoc(userRef);

            // Update room's user count
            const roomRef = doc(db, "Rooms", roomId);
            const roomDoc = await getDoc(roomRef);
            if (roomDoc.exists()) {
                const currentCount = roomDoc.data().userCount || 0;
                await updateDoc(roomRef, {
                    userCount: Math.max(0, currentCount - 1)
                });
            }

            // Redirect to dashboard
            props.history.push("/dashboard");
        } catch (error) {
            console.error("Error leaving room:", error);
            alert("Failed to leave room. Please try again.");
        }
    };

    const handleDeleteRoom = async () => {
        try {
            // Check if user is the room creator
            if (roomInfo.createdBy !== currentUser.uid) {
                alert("Only the room creator can delete the room.");
                return;
            }

            // Delete the room document
            const roomRef = doc(db, "Rooms", roomId);
            await deleteDoc(roomRef);

            // Close the room info modal
            setOpenInfo(false);

            // Use history.replace instead of push to prevent back navigation
            props.history.replace("/dashboard");
        } catch (error) {
            console.error("Error deleting room:", error);
            alert("Failed to delete room. Please try again.");
        }
    };

    return (
        <div className="h-screen bg-gray-50">
            <Navbar />
            <div className="container mx-auto px-4 py-8">
                <div className="bg-white rounded-lg shadow-lg p-6">
                    <div className="flex justify-between items-center mb-4">
                        <h1 className="text-2xl font-bold text-gray-800">
                            {roomInfo?.roomName}
                        </h1>
                        <div className="flex gap-2">
                            {roomInfo?.createdBy === currentUser.uid && (
                                <button
                                    onClick={handleDeleteRoom}
                                    className="text-red-600 hover:text-red-700">
                                    Delete Room
                                </button>
                            )}
                            <button
                                onClick={() => setOpenInfo(true)}
                                className="text-gray-600 hover:text-gray-900">
                                Room Info
                            </button>
                        </div>
                    </div>
                    <div className="h-[calc(100vh-300px)] overflow-y-auto mb-4 bg-gray-50 rounded-lg border border-gray-200 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                        {messages.map(message => (
                            <Message
                                key={message.id}
                                message={message}
                                currentUser={currentUser}
                            />
                        ))}
                        <div ref={bottomRef} />
                    </div>
                    <form
                        onSubmit={handleSendMessage}
                        className="flex gap-2">
                        <input
                            type="text"
                            name="message"
                            autoComplete="off"
                            className="flex-1 bg-white text-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-200"
                            placeholder="Type a message..."
                        />
                        <button
                            type="submit"
                            className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500">
                            Send
                        </button>
                    </form>
                </div>
            </div>
            <RoomInfoModal
                openInfo={openInfo}
                setOpenInfo={setOpenInfo}
                cancelButtonRef={cancelButtonRef}
                history={props.history}
                roomName={roomInfo?.roomName}
                roomDescription={roomInfo?.roomDescription}
                createdBy={roomInfo?.createdBy}
                uid={currentUser?.uid}
                roomId={roomId}
            />
            <RoomPasswordModal
                open={isNotAuthenticated}
                setOpen={setIsNotAuthenticated}
                uid={currentUser.uid}
                roomName={roomId}
                history={props.history}
                cancelButtonRef={cancelButtonRef}
            />
        </div>
    );
}

export default Chatroom;
