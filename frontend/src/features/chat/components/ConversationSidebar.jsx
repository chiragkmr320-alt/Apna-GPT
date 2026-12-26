
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  newConversationOpened,
  conversationSelected,
  conversationDeleted,
  conversationTitleUpdated,
  selectConversationList,
  selectCurrentConversationId,
} from "../State/conversation.slice.js";

import {
  deleteConversation,
  renameConversation,
} from "../services/conversation.service.js";

import { useAuth } from "../../../context/AuthContext";

const ConversationSidebar = ({
  isOpen,
  onClose,
  activeView = "chat",
  onOpenDocuments,
  onOpenChat,
}) => {
  const dispatch = useDispatch();

  const conversations = useSelector(selectConversationList);
  const currentConversationId = useSelector(selectCurrentConversationId);

  const { user, logout } = useAuth();

  const [menuOpenId, setMenuOpenId] = useState(null);

  // Delete states
  const [deleteId, setDeleteId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // Rename states
  const [renameId, setRenameId] = useState(null);
  const [renameTitle, setRenameTitle] = useState("");
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameError, setRenameError] = useState("");

  // Logout states
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  // New chat
  const handleNewChat = () => {
    dispatch(newConversationOpened());
    setMenuOpenId(null);
    onOpenChat?.();
    onClose?.();
  };

  // Select conversation
  const handleSelectConversation = (id) => {
    dispatch(conversationSelected(id));
    setMenuOpenId(null);
    onOpenChat?.();
    onClose?.();
  };

  // Open documents
  const handleDocumentsClick = () => {
    setMenuOpenId(null);
    onOpenDocuments?.();
  };

  // Open delete confirmation
  const handleDeleteClick = (id) => {
    setDeleteId(id);
    setDeleteError("");
    setMenuOpenId(null);
  };

  // Cancel delete
  const handleCancelDelete = () => {
    if (isDeleting) return;

    setDeleteId(null);
    setDeleteError("");
  };

  // Confirm delete
  const handleConfirmDelete = async () => {
    if (!deleteId || isDeleting) return;

    try {
      setIsDeleting(true);
      setDeleteError("");

      await deleteConversation(deleteId);

      dispatch(conversationDeleted(deleteId));

      setDeleteId(null);
    } catch (error) {
      console.error("Conversation deletion failed:", error);

      setDeleteError(
        error.response?.data?.message ||
          "Failed to delete conversation. Please try again."
      );
    } finally {
      setIsDeleting(false);
    }
  };

  // Open rename modal
  const handleRenameClick = (conversation) => {
    setRenameId(conversation.id);
    setRenameTitle(conversation.title || "");
    setRenameError("");
    setMenuOpenId(null);
  };

  // Cancel rename
  const handleCancelRename = () => {
    if (isRenaming) return;

    setRenameId(null);
    setRenameTitle("");
    setRenameError("");
  };

  // Save renamed title
  const handleSaveRename = async () => {
    const trimmedTitle = renameTitle.trim();

    if (!trimmedTitle) {
      setRenameError("Title cannot be empty");
      return;
    }

    if (!renameId || isRenaming) return;

    try {
      setIsRenaming(true);
      setRenameError("");

      await renameConversation(renameId, trimmedTitle);

      dispatch(
        conversationTitleUpdated({
          conversationId: renameId,
          title: trimmedTitle,
        })
      );

      setRenameId(null);
      setRenameTitle("");
    } catch (error) {
      console.error("Conversation rename failed:", error);

      setRenameError(
        error.response?.data?.message ||
          "Failed to rename conversation. Please try again."
      );
    } finally {
      setIsRenaming(false);
    }
  };

  // Open logout confirmation
  const handleLogoutClick = () => {
    setLogoutError("");
    setShowLogoutModal(true);
  };

  // Cancel logout
  const handleCancelLogout = () => {
    if (isLoggingOut) return;

    setShowLogoutModal(false);
    setLogoutError("");
  };

  // Confirm logout
  const handleConfirmLogout = async () => {
    if (isLoggingOut) return;

    try {
      setIsLoggingOut(true);
      setLogoutError("");

      await logout();
    } catch (error) {
      console.error("Logout failed:", error);

      setLogoutError(
        error.response?.data?.message ||
          error.message ||
          "Failed to logout. Please try again."
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          flex w-[280px] flex-col
          border-r border-gray-200 bg-white
          transition-transform duration-300
          md:static md:z-auto md:translate-x-0
          ${
            isOpen
              ? "translate-x-0"
              : "-translate-x-full md:translate-x-0"
          }
        `}
      >
        {/* Brand */}
        <div className="flex items-center justify-between px-5 py-5">
          <h1 className="text-xl font-bold tracking-tight text-gray-900">
            ApnaGPT
          </h1>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 md:hidden"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* New Chat */}
        <div className="space-y-2 px-3 pb-5">
          <button
            onClick={handleNewChat}
            className="flex w-full items-center gap-3 rounded-xl border border-gray-200 px-4 py-3 text-sm font-medium text-gray-800 transition hover:bg-gray-50"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 4v16m8-8H4"
              />
            </svg>
            New chat
          </button>

          {/* My Documents */}
          <button
            onClick={handleDocumentsClick}
            className={`
              flex w-full items-center gap-3 rounded-xl px-4 py-3
              text-sm font-medium transition
              ${
                activeView === "documents"
                  ? "bg-gray-100 text-gray-900"
                  : "text-gray-600 hover:bg-gray-50"
              }
            `}
          >
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"
              />
              <path
                strokeWidth="1.8"
                strokeLinecap="round"
                d="M14 3v6h5M9 13h6M9 17h6"
              />
            </svg>

            My Documents
          </button>
        </div>

        {/* Conversation history */}
        <div className="flex-1 overflow-y-auto px-3">
          <p className="mb-3 px-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Recent
          </p>

          <div className="space-y-1">
            {conversations?.length > 0 ? (
              conversations.map((conversation) => {
                const isActive =
                  currentConversationId === conversation.id &&
                  activeView === "chat";

                const isMenuOpen = menuOpenId === conversation.id;

                return (
                  <div
                    key={conversation.id}
                    className="group relative"
                  >
                    {/* Conversation row */}
                    <div
                      className={`
                        flex items-center gap-1 rounded-xl
                        transition
                        ${
                          isActive
                            ? "bg-gray-100"
                            : "hover:bg-gray-50"
                        }
                      `}
                    >
                      <button
                        onClick={() =>
                          handleSelectConversation(conversation.id)
                        }
                        className="min-w-0 flex-1 truncate px-3 py-3 text-left text-sm text-gray-700"
                      >
                        <span className="block truncate">
                          {conversation.title || "New conversation"}
                        </span>
                      </button>

                      {/* Three-dot menu */}
                      <button
                        onClick={(event) => {
                          event.stopPropagation();

                          setMenuOpenId(
                            isMenuOpen ? null : conversation.id
                          );
                        }}
                        className={`
                          mr-2 rounded-lg p-2 text-gray-500
                          transition hover:bg-gray-200 hover:text-gray-900
                          ${
                            isMenuOpen
                              ? "opacity-100"
                              : "opacity-100 md:opacity-0 md:group-hover:opacity-100"
                          }
                        `}
                        title="More options"
                      >
                        <svg
                          className="h-5 w-5"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <circle cx="5" cy="12" r="1.8" />
                          <circle cx="12" cy="12" r="1.8" />
                          <circle cx="19" cy="12" r="1.8" />
                        </svg>
                      </button>
                    </div>

                    {/* Dropdown */}
                    {isMenuOpen && (
                      <>
                        <button
                          aria-label="Close menu"
                          className="fixed inset-0 z-40 cursor-default"
                          onClick={() => setMenuOpenId(null)}
                        />

                        <div className="absolute right-2 top-11 z-50 w-40 rounded-xl border border-gray-200 bg-white p-1.5 shadow-lg">

                          <button
                            onClick={() =>
                              handleRenameClick(conversation)
                            }
                            className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-gray-700 transition hover:bg-gray-100"
                          >
                            <svg
                              className="h-4 w-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="m16 4 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z"
                              />
                            </svg>
                            Rename
                          </button>

                          <button
                            onClick={() =>
                              handleDeleteClick(conversation.id)
                            }
                            className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-red-600 transition hover:bg-red-50"
                          >
                            <svg
                              className="h-4 w-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M4 7h16M10 11v6m4-6v6M5 7l1 13h12l1-13M9 7V4h6v3"
                              />
                            </svg>
                            Delete chat
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })
            ) : (
              <p className="px-3 py-5 text-center text-sm text-gray-400">
                No conversations yet
              </p>
            )}
          </div>
        </div>

        {/* Account section */}
        <div className="border-t border-gray-200 p-3">
          <div className="flex items-center gap-3 rounded-xl px-2 py-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-200 text-sm font-semibold text-gray-700">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-gray-800">
                {user?.name || "User"}
              </p>

              <p className="truncate text-xs text-gray-500">
                {user?.email || ""}
              </p>
            </div>

            <button
              onClick={handleLogoutClick}
              title="Logout"
              className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                  d="M15 17l5-5-5-5M20 12H9m3 5v1a2 2 0 01-2-2H6a2 2 0 01-2-2V6a2 2 0 012-2h4a2 2 0 012 2v1"
                />
              </svg>
            </button>
          </div>
        </div>
      </aside>

      {/* Rename modal */}
      {renameId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-950/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-[400px] rounded-2xl border border-gray-100 bg-white p-6 shadow-2xl">
            <h2 className="text-lg font-semibold text-gray-900">
              Rename conversation
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Enter a new name for this conversation.
            </p>

            <input
              type="text"
              value={renameTitle}
              onChange={(event) =>
                setRenameTitle(event.target.value)
              }
              onKeyDown={(event) => {
                if (event.key === "Enter") handleSaveRename();
                if (event.key === "Escape") handleCancelRename();
              }}
              maxLength={100}
              autoFocus
              placeholder="Conversation title"
              className="mt-5 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-gray-400 focus:ring-2 focus:ring-gray-100"
            />

            {renameError && (
              <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                {renameError}
              </p>
            )}

            <div className="mt-7 flex justify-end gap-3">
              <button
                onClick={handleCancelRename}
                disabled={isRenaming}
                className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={handleSaveRename}
                disabled={isRenaming || !renameTitle.trim()}
                className="rounded-xl bg-gray-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isRenaming ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {deleteId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-950/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-[400px] rounded-2xl border border-gray-100 bg-white p-6 shadow-2xl">

            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 7h16M10 11v6m4-6v6M5 7l1 13h12l1-13M9 7V4h6v3"
                />
              </svg>
            </div>

            <h2 className="text-lg font-semibold text-gray-900">
              Delete conversation?
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Are you sure you want to delete this conversation? All
              messages in this chat will be permanently deleted. This
              action cannot be undone.
            </p>

            {deleteError && (
              <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                {deleteError}
              </p>
            )}

            <div className="mt-7 flex justify-end gap-3">
              <button
                onClick={handleCancelDelete}
                disabled={isDeleting}
                className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="flex min-w-[110px] items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isDeleting ? "Deleting" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Logout confirmation modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-gray-950/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-[400px] rounded-2xl border border-gray-100 bg-white p-6 shadow-2xl">

            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 17l5-5-5-5M20 12H9m3 5v1a2 2 0 01-2-2H6a2 2 0 01-2-2V6a2 2 0 012-2h4a2 2 0 012 2v1"
                />
              </svg>
            </div>

            <h2 className="text-lg font-semibold text-gray-900">
              Logout from ApnaGPT?
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Are you sure you want to logout from your account?
              You will need to login again to access your conversations.
            </p>

            {logoutError && (
              <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                {logoutError}
              </p>
            )}

            <div className="mt-7 flex justify-end gap-3">
              <button
                onClick={handleCancelLogout}
                disabled={isLoggingOut}
                className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={handleConfirmLogout}
                disabled={isLoggingOut}
                className="min-w-[110px] rounded-xl bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoggingOut ? "Logging out..." : "Logout"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ConversationSidebar;
