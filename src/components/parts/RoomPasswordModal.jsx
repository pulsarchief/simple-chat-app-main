import { Dialog, Transition } from "@headlessui/react";
import { Fragment, useCallback, useState } from "react";
import {
    db,
    doc,
    setDoc,
    getDoc,
    updateDoc,
    increment,
    serverTimestamp
} from "../../firebaseConfig";
import { auth } from "../../firebaseConfig";

export default function RoomPasswordModal(props) {
    const { open, setOpen, cancelButtonRef, roomName, uid, history } = props;
    const [error, setError] = useState("");

    const handleSubmit = useCallback(
        async event => {
            event.preventDefault();
            const passwordInput = event.target.elements.password;
            const password = passwordInput.value;

            try {
                // Get room document to check password
                const roomRef = doc(db, "Rooms", roomName);
                const roomDoc = await getDoc(roomRef);

                if (!roomDoc.exists()) {
                    throw new Error("Room not found");
                }

                const roomData = roomDoc.data();

                // Check if password is correct
                if (roomData.password !== password) {
                    setError("Incorrect password");
                    return;
                }

                // First check if user is already in the room
                const userRef = doc(db, "Rooms", roomName, "Users", uid);
                const userDoc = await getDoc(userRef);

                if (!userDoc.exists()) {
                    // Add user to room's Users collection
                    await setDoc(userRef, {
                        joinedAt: serverTimestamp(),
                        email: auth.currentUser.email,
                        userName: auth.currentUser.email || "Anonymous"
                    });

                    // Update room's user count
                    await updateDoc(roomRef, {
                        userCount: increment(1)
                    });
                }

                // Clear error and close modal
                setError("");
                setOpen(false);

                // Redirect to chatroom
                history.push(`/chatroom/${roomName}`);
            } catch (error) {
                console.error("Error joining room:", error);
                setError(error.message);
            }
        },
        [roomName, uid, setOpen, history]
    );

    return (
        <Transition.Root
            show={open}
            as={Fragment}>
            <Dialog
                as="div"
                static
                className="fixed z-30 inset-0 overflow-y-auto"
                initialFocus={cancelButtonRef}
                open={open}
                onClose={() => {}}>
                <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                    <Transition.Child
                        as={Fragment}
                        enter="ease-out duration-300"
                        enterFrom="opacity-0"
                        enterTo="opacity-100"
                        leave="ease-in duration-200"
                        leaveFrom="opacity-100"
                        leaveTo="opacity-0">
                        <Dialog.Overlay className="fixed inset-0 bg-gray-900 transition-opacity" />
                    </Transition.Child>

                    {/* This element is to trick the browser into centering the modal contents. */}
                    <span
                        className="hidden sm:inline-block sm:align-middle sm:h-screen"
                        aria-hidden="true">
                        &#8203;
                    </span>

                    <Transition.Child
                        as={Fragment}
                        enter="ease-out duration-300"
                        enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                        enterTo="opacity-100 translate-y-0 sm:scale-100"
                        leave="ease-in duration-200"
                        leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                        leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95">
                        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg">
                            <form onSubmit={handleSubmit}>
                                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                                    <div className="sm:flex sm:items-start">
                                        <div className="mt-3 sm:mt-0 sm:text-left w-full">
                                            <Dialog.Title
                                                as="h3"
                                                className="text-lg leading-6 font-medium text-gray-800">
                                                Enter Password
                                            </Dialog.Title>

                                            <div className="w-full mt-2">
                                                <input
                                                    id="password"
                                                    name="password"
                                                    type="password"
                                                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                                    placeholder="Password"
                                                    required
                                                />
                                            </div>
                                            {error && (
                                                <p className="mt-2 text-sm text-red-600">
                                                    {error}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse text-center">
                                    <button
                                        type="submit"
                                        className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm">
                                        Enter Room
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            history.push("/dashboard");
                                        }}
                                        className="w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm">
                                        Back
                                    </button>
                                </div>
                            </form>
                        </div>
                    </Transition.Child>
                </div>
            </Dialog>
        </Transition.Root>
    );
}
