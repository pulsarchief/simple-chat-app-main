import { formatRelative } from "date-fns";
import React, { useContext } from "react";
import { AuthContext } from "./../auth/AuthProvider";

const formatDate = date => {
    let formattedDate = "";

    if (date) {
        // Convert the date in words relative to the current date
        formattedDate = formatRelative(date, new Date());

        // Uppercase the first letter
        formattedDate =
            formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1);
    }

    return formattedDate;
};

function Message(props) {
    const { currentUser } = useContext(AuthContext);
    const { message } = props;

    // Early return if message is not properly structured
    if (!message || typeof message !== "object") {
        console.error("Invalid message object:", message);
        return null;
    }

    const messageText = message.message || message.Message || "";
    const messageTime = message.sentAt
        ? new Date(message.sentAt.seconds * 1000)
        : null;
    const userName = message.userName || message.displayName || "Guest User";
    const photoURL =
        message.photoURL ||
        "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";

    const formatMessage = text => {
        return text.replace(/(https?:\/\/[^\s]+)/g, url => {
            return (
                "<a href=" +
                url +
                ' class="underline hover:text-gray-300" target="_blank" rel="noopener noreferrer">' +
                url +
                "</a>"
            );
        });
    };

    return (
        <div className="mx-4">
            {message.sentBy === currentUser.uid ? (
                <div className="chat-message mt-2">
                    <div className="flex items-end justify-end">
                        <div className="flex flex-col space-y-2 text-xs max-w-xs mx-2 order-1 items-end">
                            <div>
                                <span
                                    className="px-4 py-2 rounded-lg inline-block max-w-sm break-all float-right rounded-br-none bg-blue-600 text-white"
                                    dangerouslySetInnerHTML={{
                                        __html: formatMessage(messageText)
                                    }}
                                />
                                <br />
                                <small className="float-right text-gray-500">
                                    {userName} - {formatDate(messageTime)}
                                </small>
                            </div>
                        </div>
                        <img
                            src={photoURL}
                            alt={userName}
                            className="w-6 h-6 rounded-full order-2"
                        />
                    </div>
                </div>
            ) : (
                <div className="chat-message mt-2">
                    <div className="flex items-end">
                        <div className="flex flex-col space-y-2 text-xs max-w-xs mx-2 order-2 items-start">
                            <div>
                                <span
                                    className="px-4 py-2 rounded-lg inline-block max-w-sm break-all rounded-bl-none bg-gray-200 text-gray-800"
                                    dangerouslySetInnerHTML={{
                                        __html: formatMessage(messageText)
                                    }}
                                />
                                <br />
                                <small className="text-gray-500">
                                    {userName} - {formatDate(messageTime)}
                                </small>
                            </div>
                        </div>
                        <img
                            src={photoURL}
                            alt={userName}
                            className="w-6 h-6 rounded-full order-1"
                        />
                    </div>
                </div>
            )}
        </div>
    );
}

export default Message;
