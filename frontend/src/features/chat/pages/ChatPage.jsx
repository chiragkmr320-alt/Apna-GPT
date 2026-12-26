
import { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  getAllConversations,
  getMessagesByConversation,
} from "../services/conversation.service.js";

import {
  conversationsLoaded,
  messagesLoaded,
  userMessageSent,
  conversationStarted,
  aiTokenReceived,
  aiMessageCompleted,
  aiMessageFailed,
  selectCurrentConversationId,
  regenerateStarted,
  NEW_CONVERSATION_KEY,
} from "../State/conversation.slice.js";

import ConversationSidebar from "../components/ConversationSidebar";
import ChatHeader from "../components/ChatHeader";
import MessageThread from "../components/MessageThread";
import Composer from "../components/Composer";

import DocumentsPage from "../../documents/pages/DocumentsPage.jsx";

const ChatPage = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeView, setActiveView] = useState("chat");

  // Selected PDFs for RAG
  const [selectedDocumentIds, setSelectedDocumentIds] = useState([]);

  const abortControllerRef = useRef(null);
  const readerRef = useRef(null);

  const dispatch = useDispatch();

  const currentConversationId = useSelector(
    selectCurrentConversationId
  );

  const cachedMessages = useSelector(
    (state) => state.conversation.messages
  );

  // Sidebar handlers
  const handleOpenSidebar = () => setIsSidebarOpen(true);

  const handleCloseSidebar = () => setIsSidebarOpen(false);

  const handleOpenDocuments = () => {
    setActiveView("documents");
    setIsSidebarOpen(false);
  };

  const handleOpenChat = () => {
    setActiveView("chat");
    setIsSidebarOpen(false);
  };

  // Common SSE streaming handler
  const streamResponse = async ({
    content,
    conversationId,
    selectedDocumentIds = [],
    attachments = [],
    isRegenerate = false,
  }) => {
    const controller = new AbortController();

    abortControllerRef.current = controller;

    try {
      const token = localStorage.getItem("accessToken");

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/conversations`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          credentials: "include",
          signal: controller.signal,

          body: JSON.stringify({
            content,
            conversation: conversationId,
            selectedDocumentIds,
            attachments,

            ...(isRegenerate && {
              isRegenerate: true,
            }),
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
      }

      if (!response.body) {
        throw new Error("Streaming response body not available");
      }

      const reader = response.body.getReader();

      readerRef.current = reader;

      const decoder = new TextDecoder();

      let buffer = "";

      const processEvent = (eventText) => {
        const dataLine = eventText
          .split(/\r?\n/)
          .find((line) => line.startsWith("data:"));

        if (!dataLine) return;

        const json = JSON.parse(dataLine.slice(5).trim());

        // Handle backend errors
        if (json.error) {
          throw new Error(json.error);
        }

        // Conversation created
        if (json.conversationId) {
          dispatch(
            conversationStarted({
              id: json.conversationId,
              title: json.title,
            })
          );
        }

        // AI response chunks
        if (json.chunk !== undefined) {
          dispatch(aiTokenReceived(json.chunk));
        }
      };

      while (true) {
        const { value, done } = await reader.read();

        buffer += decoder.decode(
          value || new Uint8Array(),
          { stream: !done }
        );

        const events = buffer.split(/\r?\n\r?\n/);

        buffer = events.pop() || "";

        for (const eventText of events) {
          if (eventText.trim()) {
            processEvent(eventText);
          }
        }

        if (done) break;
      }

      if (buffer.trim()) {
        processEvent(buffer);
      }

      dispatch(aiMessageCompleted());

    } catch (error) {
      if (error.name === "AbortError") {
        dispatch(aiMessageCompleted());
        return;
      }

      console.error("Streaming failed:", error);

      dispatch(
        aiMessageFailed(
          error.message || "Something went wrong"
        )
      );

    } finally {
      readerRef.current = null;
      abortControllerRef.current = null;
    }
  };

  // Send message with selected PDF IDs and attachments
  const handleSendMessage = async (
    content,
    documentIds = [],
    attachments = []
  ) => {
    const conversationId =
      currentConversationId ?? NEW_CONVERSATION_KEY;

    const uniqueDocumentIds = [...new Set(documentIds)];

    // Add user message immediately
    dispatch(
      userMessageSent({
        conversationId,
        content,
        attachments,
      })
    );

    await streamResponse({
      content,
      conversationId: currentConversationId,
      selectedDocumentIds: uniqueDocumentIds,
      attachments,
    });
  };

  // Stop AI generation
  const handleStop = () => {
    abortControllerRef.current?.abort();

    readerRef.current?.cancel().catch(() => {});
  };

  // Regenerate previous AI response
  const handleRegenerate = async (content) => {
    if (!currentConversationId) return;

    dispatch(
      regenerateStarted({
        conversationId: currentConversationId,
      })
    );

    await streamResponse({
      content,
      conversationId: currentConversationId,
      selectedDocumentIds,
      isRegenerate: true,
    });
  };

  // Fetch conversations
  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const response = await getAllConversations();

        const formattedConversations =
          response.conversations.map((item) => ({
            id: item._id,
            title: item.title,
            createdAt: item.createdAt,
          }));

        dispatch(
          conversationsLoaded(formattedConversations)
        );

      } catch (error) {
        console.error(
          "Failed to fetch conversations:",
          error
        );
      }
    };

    fetchConversations();
  }, [dispatch]);

  // Fetch messages of selected conversation
  useEffect(() => {
    if (!currentConversationId) return;

    if (
      cachedMessages[currentConversationId] !== undefined
    ) {
      return;
    }

    const fetchMessages = async () => {
      try {
        const response = await getMessagesByConversation(
          currentConversationId
        );

        const formattedMessages = response.messages.map(
          (item) => ({
            id: item._id,
            role: item.role,
            content: item.content,
            attachments: item.attachments || [],
            createdAt: item.createdAt,
          })
        );

        dispatch(
          messagesLoaded({
            conversationId: currentConversationId,
            messages: formattedMessages,
          })
        );

      } catch (error) {
        console.error(
          "Failed to fetch messages:",
          error
        );
      }
    };

    fetchMessages();

  }, [
    currentConversationId,
    cachedMessages,
    dispatch,
  ]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-white">

      <ConversationSidebar
        isOpen={isSidebarOpen}
        onClose={handleCloseSidebar}
        activeView={activeView}
        onOpenDocuments={handleOpenDocuments}
        onOpenChat={handleOpenChat}
      />

      <main className="flex min-w-0 flex-1 flex-col">

        {activeView === "chat" ? (
          <>
            <ChatHeader
              onMenuClick={handleOpenSidebar}
            />

            <MessageThread
              onRegenerate={handleRegenerate}
            />

            <Composer
              onSend={handleSendMessage}
              onStop={handleStop}
              selectedDocumentIds={selectedDocumentIds}
              onSelectedDocumentsChange={setSelectedDocumentIds}
            />
          </>
        ) : (
          <DocumentsPage />
        )}

      </main>
    </div>
  );
};

export default ChatPage;
