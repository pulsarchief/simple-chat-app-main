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
    const [isSending, setIsSending] = useState(false);
    const cancelButtonRef = useRef(null);
    const audioRef = useRef(new Audio("/notification.mp3"));
    const [soundEnabled, setSoundEnabled] = useState(true);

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

                // Check if there are new messages
                if (messagesList.length > messages.length) {
                    // Play sound if enabled and message is not from current user
                    const lastMessage = messagesList[messagesList.length - 1];
                    if (
                        soundEnabled &&
                        lastMessage.sentBy !== currentUser?.uid
                    ) {
                        // Reset the audio to the beginning
                        audioRef.current.currentTime = 0;
                        // Play the sound with better error handling
                        audioRef.current
                            .play()
                            .then(() => {
                                console.log(
                                    "Notification sound played successfully"
                                );
                            })
                            .catch(error => {
                                console.error(
                                    "Error playing notification sound:",
                                    error
                                );
                                // Try to reload the audio
                                audioRef.current.load();
                            });
                    }
                }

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
    }, [roomId, messages.length, currentUser?.uid, soundEnabled]);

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
            setIsSending(true);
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

            const messageRef = await addDoc(conversationRef, messageData);

            // Update room's latest message
            await updateDoc(roomRef, {
                latestMessageSent: serverTimestamp(),
                latestMessage: messageInput.value
            });

            // Clear input
            messageInput.value = "";
        } catch (error) {
            console.error("Error sending message:", error);
            alert(`Failed to send message: ${error.message}`);
        } finally {
            setIsSending(false);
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
        <div className="h-screen bg-gradient-to-br from-gray-50 to-gray-100">
            <Navbar />
            <div className="container mx-auto px-4 py-8">
                <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                    {/* Room Header */}
                    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4">
                        <div className="flex justify-between items-center">
                            <div className="flex items-center space-x-3">
                                <div className="h-10 w-10 rounded-lg bg-white/10 flex items-center justify-center">
                                    <svg
                                        className="h-6 w-6 text-white"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor">
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                                        />
                                    </svg>
                                </div>
                                <div>
                                    <h1 className="text-xl font-bold text-white">
                                        {roomInfo?.roomName}
                                    </h1>
                                    <p className="text-sm text-white/80">
                                        {messages.length} messages
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center space-x-3">
                                {roomInfo?.createdBy === currentUser.uid && (
                                    <button
                                        onClick={handleDeleteRoom}
                                        className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-500/10 hover:bg-red-500/20 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors duration-200">
                                        <svg
                                            className="h-5 w-5 mr-2"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor">
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                            />
                                        </svg>
                                        Delete Room
                                    </button>
                                )}
                                <button
                                    onClick={() => setOpenInfo(true)}
                                    className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-white/10 hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-white transition-colors duration-200">
                                    <svg
                                        className="h-5 w-5 mr-2"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor">
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                        />
                                    </svg>
                                    Room Info
                                </button>
                                <button
                                    onClick={() =>
                                        setSoundEnabled(!soundEnabled)
                                    }
                                    className={`p-2 rounded-lg transition-colors duration-200 ${
                                        soundEnabled
                                            ? "bg-blue-100 text-blue-600 hover:bg-blue-200"
                                            : "bg-gray-100 text-gray-400 hover:bg-gray-200"
                                    }`}
                                    title={
                                        soundEnabled
                                            ? "Disable sound"
                                            : "Enable sound"
                                    }>
                                    <svg
                                        className="w-5 h-5"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24">
                                        {soundEnabled ? (
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2"
                                                d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15.536a5 5 0 001.414 1.414m2.828-9.9a9 9 0 012.728-2.728"
                                            />
                                        ) : (
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2"
                                                d="M5.586 15.536a5 5 0 001.414 1.414m2.828-9.9a9 9 0 012.728-2.728M5.586 15.536a5 5 0 001.414 1.414m2.828-9.9a9 9 0 012.728-2.728"
                                            />
                                        )}
                                    </svg>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Messages Area */}
                    <div className="h-[calc(100vh-300px)] overflow-y-auto p-4 bg-gray-50 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                        {messages.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-gray-500">
                                <svg
                                    className="h-12 w-12 mb-4"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor">
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                                    />
                                </svg>
                                <p className="text-lg font-medium">
                                    No messages yet
                                </p>
                                <p className="text-sm">
                                    Be the first to start the conversation!
                                </p>
                            </div>
                        ) : (
                            messages.map(message => (
                                <Message
                                    key={message.id}
                                    message={message}
                                    currentUser={currentUser}
                                />
                            ))
                        )}
                        <div ref={bottomRef} />
                    </div>

                    {/* Message Input */}
                    <div className="border-t border-gray-200 bg-white p-4">
                        <form
                            onSubmit={handleSendMessage}
                            className="flex gap-2">
                            <input
                                type="text"
                                name="message"
                                autoComplete="off"
                                className="flex-1 bg-gray-50 text-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-200 transition-colors duration-200"
                                placeholder="Type a message..."
                            />
                            <button
                                type="submit"
                                disabled={isSending}
                                className="inline-flex items-center px-6 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed">
                                {isSending ? (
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
                                        Sending...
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
                                                d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                                            />
                                        </svg>
                                        Send
                                    </>
                                )}
                            </button>
                        </form>
                    </div>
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
