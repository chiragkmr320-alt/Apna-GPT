
import { useDispatch, useSelector } from "react-redux";
import {
  newConversationOpened,
  selectCurrentTitle,
} from "../State/conversation.slice.js";

const ChatHeader = ({ onMenuClick }) => {
  const dispatch = useDispatch();

  const title = useSelector(selectCurrentTitle);

  const handleNewChat = () => {
    dispatch(newConversationOpened());
  };

  return (
    <header className="flex h-16 w-full items-center justify-between border-b border-gray-200 bg-white px-4 sm:px-6">

      {/* Left Section */}
      <div className="flex min-w-0 items-center gap-3">

        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-gray-600 transition hover:bg-gray-100"
          aria-label="Open sidebar"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="21"
            height="21"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <path d="M9 4v16" />
          </svg>
        </button>

        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold text-gray-800 sm:text-base">
            {title}
          </h2>
          <p className="text-xs text-gray-400">
            ApnaGPT
          </p>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-2">

        <button
          onClick={handleNewChat}
          className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
        >
          <span className="text-lg">＋</span>
          <span className="hidden sm:inline">New chat</span>
        </button>

      </div>
    </header>
  );
};

export default ChatHeader;
