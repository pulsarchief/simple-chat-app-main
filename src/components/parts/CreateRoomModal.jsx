import { Dialog, Transition } from "@headlessui/react";
import { Fragment, useCallback, useState } from "react";
import {
    db,
    collection,
    doc,
    getDoc,
    setDoc,
    serverTimestamp
} from "../../firebaseConfig";

export default function CreateRoomModal(props) {
    const { open, setOpen, cancelButtonRef, currentUserID, history } = props;
    const [requirePassword, setRequirePassword] = useState(false);
    const [roomExistError, setRoomExistError] = useState(false);
    const [error, setError] = useState(null);
    const [roomName, setRoomName] = useState("");
    const [roomDescription, setRoomDescription] = useState("");
    const [password, setPassword] = useState("");

    const handleAddRoom = useCallback(
        async event => {
            event.preventDefault();
            setError(null);
            setRoomExistError(false);

            if (!currentUserID) {
                setError("You must be logged in to create a room");
                return;
            }

            try {
                const roomRef = doc(db, "Rooms", roomName);
                const roomDoc = await getDoc(roomRef);

                if (roomDoc.exists()) {
                    setRoomExistError(true);
                } else {
                    const roomData = {
                        roomName: roomName,
                        description: roomDescription,
                        requirePassword: requirePassword,
                        password: requirePassword ? password : null,
                        createdAt: serverTimestamp(),
                        createdBy: currentUserID,
                        latestMessageSent: serverTimestamp()
                    };

                    await setDoc(roomRef, roomData);

                    // Create the Users subcollection with the creator as the first user
                    const userRef = doc(
                        db,
                        "Rooms",
                        roomName,
                        "Users",
                        currentUserID
                    );
                    await setDoc(userRef, {
                        joinedAt: serverTimestamp()
                    });

                    setOpen(false);
                    history.push("/chatroom/" + roomName);
                }
            } catch (error) {
                console.error("Error creating room:", error);
                setError(
                    error.message || "Failed to create room. Please try again."
                );
            }
        },
        [
            requirePassword,
            setOpen,
            currentUserID,
            history,
            roomName,
            roomDescription,
            password
        ]
    );

    return (
        <Transition.Root
            show={open}
            as={Fragment}>
            <Dialog
                as="div"
                static
                className="fixed z-10 inset-0 overflow-y-auto"
                initialFocus={cancelButtonRef}
                open={open}
                onClose={setOpen}>
                <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                    <Transition.Child
                        as={Fragment}
                        enter="ease-out duration-300"
                        enterFrom="opacity-0"
                        enterTo="opacity-100"
                        leave="ease-in duration-200"
                        leaveFrom="opacity-100"
                        leaveTo="opacity-0">
                        <Dialog.Overlay className="fixed inset-0 bg-gray-900 bg-opacity-75 transition-opacity" />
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
                            <form
                                className="w-full"
                                onSubmit={handleAddRoom}>
                                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                                    <div className="sm:flex sm:items-start">
                                        <div className="mt-3 sm:mt-0 sm:text-left w-full">
                                            <Dialog.Title
                                                as="h3"
                                                className="text-lg text-center leading-6 font-medium text-gray-800">
                                                Create A Room
                                            </Dialog.Title>

                                            <div className="mt-4">
                                                <label className="block text-gray-700 text-sm font-bold mb-2">
                                                    Room Name
                                                </label>
                                                <input
                                                    type="text"
                                                    value={roomName}
                                                    onChange={e =>
                                                        setRoomName(
                                                            e.target.value
                                                        )
                                                    }
                                                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                                    placeholder="Room Name"
                                                    required
                                                />
                                            </div>

                                            <div className="mt-4">
                                                <label className="block text-gray-700 text-sm font-bold mb-2">
                                                    Room Description
                                                </label>
                                                <textarea
                                                    value={roomDescription}
                                                    onChange={e =>
                                                        setRoomDescription(
                                                            e.target.value
                                                        )
                                                    }
                                                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                                    placeholder="Room Description"
                                                    required
                                                />
                                            </div>

                                            <div className="flex items-center mt-3 mb-2 w-full">
                                                <label
                                                    htmlFor="requirePassword"
                                                    className="flex items-center cursor-pointer">
                                                    <div className="relative">
                                                        <input
                                                            id="requirePassword"
                                                            type="checkbox"
                                                            checked={
                                                                requirePassword
                                                            }
                                                            onChange={() => {
                                                                setRequirePassword(
                                                                    !requirePassword
                                                                );
                                                            }}
                                                            className="sr-only"
                                                        />

                                                        <div className="w-10 h-4 bg-gray-300 rounded-full shadow-inner"></div>
                                                        <div className="dot absolute w-6 h-6 bg-white rounded-full shadow -left-1 -top-1 transition"></div>
                                                    </div>
                                                    <div className="ml-3 text-gray-700">
                                                        Require Password
                                                    </div>
                                                </label>
                                            </div>

                                            {requirePassword && (
                                                <div className="mt-4">
                                                    <label className="block text-gray-700 text-sm font-bold mb-2">
                                                        Password
                                                    </label>
                                                    <input
                                                        type="password"
                                                        value={password}
                                                        onChange={e =>
                                                            setPassword(
                                                                e.target.value
                                                            )
                                                        }
                                                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                                        placeholder="Password"
                                                        required
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse text-center">
                                    <button
                                        type="submit"
                                        className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm">
                                        Create Room
                                    </button>
                                    <button
                                        type="button"
                                        className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                                        onClick={() => setOpen(false)}
                                        ref={cancelButtonRef}>
                                        Cancel
                                    </button>
                                    {roomExistError && (
                                        <small className="text-center text-red-600 text-xs">
                                            ROOM NAME EXISTS!
                                        </small>
                                    )}
                                    {error && (
                                        <small className="text-center text-red-600 text-xs">
                                            {error}
                                        </small>
                                    )}
                                </div>
                            </form>
                        </div>
                    </Transition.Child>
                </div>
            </Dialog>
        </Transition.Root>
    );
}
