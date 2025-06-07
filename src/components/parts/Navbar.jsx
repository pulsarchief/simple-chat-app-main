import { Disclosure, Menu, Transition } from "@headlessui/react";
import React, { Fragment, useRef, useState } from "react";
import { withRouter } from "react-router-dom";
import { auth } from "./../../firebaseConfig";
import { signOut } from "firebase/auth";
import CreateRoomModal from "./CreateRoomModal";

function classNames(...classes) {
    return classes.filter(Boolean).join(" ");
}

function Navbar(props) {
    const { currentUser, history, profile } = props;
    const [open, setOpen] = useState(false);
    const cancelButtonRef = useRef(null);

    const redirectTo = location => {
        history.push("/" + location);
    };

    const handleSignOut = async () => {
        try {
            await signOut(auth);
            history.push("/");
        } catch (error) {
            console.error("Error signing out:", error);
        }
    };

    return (
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600">
            <div className="max-w-7xl mx-auto">
                <div className="relative flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
                    {/* Left section - Logo and Brand */}
                    <div className="flex items-center">
                        <div className="flex-shrink-0">
                            <div className="flex items-center space-x-2">
                                <div className="h-8 w-8 rounded-lg bg-white/10 flex items-center justify-center">
                                    <svg
                                        className="h-5 w-5 text-white"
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
                                <h1 className="text-white text-2xl font-bold tracking-tight">
                                    Chat
                                    <span className="text-yellow-300">Hub</span>
                                </h1>
                            </div>
                        </div>
                    </div>

                    {/* Center section - Navigation */}
                    <div className="hidden md:flex items-center justify-center flex-1 px-4">
                        <nav className="flex space-x-4">
                            <button
                                onClick={() => history.push("/")}
                                className="text-white/80 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200">
                                Home
                            </button>
                            <button
                                onClick={() => history.push("/profile")}
                                className="text-white/80 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200">
                                Profile
                            </button>
                        </nav>
                    </div>

                    {/* Right section - Actions */}
                    <div className="flex items-center space-x-4">
                        {!profile ? (
                            <button
                                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-700 hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-blue-600 focus:ring-white transition-all duration-200 shadow-sm"
                                onClick={() => setOpen(true)}>
                                <svg
                                    className="h-5 w-5 mr-2"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor">
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M12 4v16m8-8H4"
                                    />
                                </svg>
                                Create Room
                            </button>
                        ) : (
                            <button
                                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-700 hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-blue-600 focus:ring-white transition-all duration-200 shadow-sm"
                                onClick={() => redirectTo("")}>
                                <svg
                                    className="h-5 w-5 mr-2"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor">
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                                    />
                                </svg>
                                Back to Home
                            </button>
                        )}

                        {/* Profile dropdown */}
                        <Menu
                            as="div"
                            className="relative">
                            {({ open }) => (
                                <>
                                    <Menu.Button className="bg-white/10 hover:bg-white/20 flex text-sm rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-blue-600 focus:ring-white transition-all duration-200">
                                        <span className="sr-only">
                                            Open user menu
                                        </span>
                                        <div className="h-8 w-8 rounded-full bg-white/20 flex items-center justify-center text-white font-medium">
                                            {currentUser?.email?.[0].toUpperCase()}
                                        </div>
                                    </Menu.Button>

                                    <Transition
                                        show={open}
                                        as={Fragment}
                                        enter="transition ease-out duration-100"
                                        enterFrom="transform opacity-0 scale-95"
                                        enterTo="transform opacity-100 scale-100"
                                        leave="transition ease-in duration-75"
                                        leaveFrom="transform opacity-100 scale-100"
                                        leaveTo="transform opacity-0 scale-95">
                                        <Menu.Items
                                            static
                                            className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg py-1 bg-white ring-1 ring-black ring-opacity-5 focus:outline-none">
                                            {!profile ? (
                                                <Menu.Item>
                                                    {({ active }) => (
                                                        <button
                                                            onClick={() =>
                                                                history.push(
                                                                    "/profile"
                                                                )
                                                            }
                                                            className={classNames(
                                                                active
                                                                    ? "bg-gray-100"
                                                                    : "",
                                                                "flex items-center px-4 py-2 text-sm text-gray-700 w-full text-left"
                                                            )}>
                                                            <svg
                                                                className="h-5 w-5 mr-2 text-gray-500"
                                                                fill="none"
                                                                viewBox="0 0 24 24"
                                                                stroke="currentColor">
                                                                <path
                                                                    strokeLinecap="round"
                                                                    strokeLinejoin="round"
                                                                    strokeWidth={
                                                                        2
                                                                    }
                                                                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                                                                />
                                                            </svg>
                                                            Your Profile
                                                        </button>
                                                    )}
                                                </Menu.Item>
                                            ) : null}

                                            <Menu.Item>
                                                {({ active }) => (
                                                    <button
                                                        onClick={handleSignOut}
                                                        className={classNames(
                                                            active
                                                                ? "bg-gray-100"
                                                                : "",
                                                            "flex items-center px-4 py-2 text-sm text-gray-700 w-full text-left"
                                                        )}>
                                                        <svg
                                                            className="h-5 w-5 mr-2 text-gray-500"
                                                            fill="none"
                                                            viewBox="0 0 24 24"
                                                            stroke="currentColor">
                                                            <path
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                strokeWidth={2}
                                                                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                                                            />
                                                        </svg>
                                                        Sign out
                                                    </button>
                                                )}
                                            </Menu.Item>
                                        </Menu.Items>
                                    </Transition>
                                </>
                            )}
                        </Menu>
                    </div>
                </div>
            </div>

            <CreateRoomModal
                history={history}
                currentUserID={currentUser?.uid}
                open={open}
                setOpen={setOpen}
                cancelButtonRef={cancelButtonRef}
            />
        </div>
    );
}

export default withRouter(Navbar);
