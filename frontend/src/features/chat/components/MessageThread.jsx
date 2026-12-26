
import { useEffect, useRef } from "react";
import { useSelector } from "react-redux";

import MarkdownMessage from "./MarkdownMessage";

import {
  selectCurrentMessages,
  selectCurrentAiMessage,
} from "../State/conversation.slice.js";

const MessageThread = ({ onRegenerate }) => {
  const messages = useSelector(selectCurrentMessages) || [];
  const aiLatestMessage = useSelector(selectCurrentAiMessage);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, aiLatestMessage?.content]);

  const hasMessages =
    messages.length > 0 || Boolean(aiLatestMessage);

  const lastAssistantIndex = messages.reduce(
    (lastIndex, message, index) =>
      message.role === "assistant" ? index : lastIndex,
    -1
  );

  return (
    <div className="flex flex-1 flex-col overflow-y-auto bg-white">
      {!hasMessages ? (
        <div className="flex flex-1 flex-col items-center justify-center px-5 text-center">
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 text-3xl">
            ✨
          </div>

          <h1 className="text-2xl font-semibold text-gray-900">
            What can I help with?
          </h1>

          <p className="mt-2 max-w-md text-sm text-gray-500">
            Ask anything, explore ideas, write code, or learn something new.
          </p>
        </div>
      ) : (
        <div className="mx-auto w-full max-w-3xl flex-1 space-y-8 px-4 py-8 sm:px-6">
          {messages.map((message, index) => {
            const isUser = message.role === "user";

            const previousUserMessage = messages
              .slice(0, index)
              .reverse()
              .find((item) => item.role === "user");

            return (
              <div
                key={message.id}
                className={`flex w-full ${
                  isUser ? "justify-end" : "justify-start"
                }`}
              >
                {isUser ? (
                  <div className="flex max-w-[90%] flex-col items-end gap-2 sm:max-w-[75%]">

                    {/* PDF Attachments */}
                    {message.attachments?.length > 0 && (
                      <div className="flex flex-wrap justify-end gap-2">
                        {message.attachments.map((attachment, attachmentIndex) => (
                          <div
                            key={`${attachment.documentId}-${attachmentIndex}`}
                            className="flex min-w-0 max-w-64 items-center gap-3 rounded-2xl border border-gray-200 bg-white px-3 py-3 shadow-sm"
                          >
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-xl">
                              📄
                            </div>

                            <div className="min-w-0 text-left">
                              <p className="truncate text-sm font-medium text-gray-800">
                                {attachment.originalName}
                              </p>

                              <p className="mt-0.5 text-xs text-gray-500">
                                PDF document
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* User Message */}
                    <div className="rounded-3xl bg-gray-100 px-5 py-3 text-gray-900">
                      <MarkdownMessage
                        content={message.content}
                        role="user"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="w-full max-w-full text-gray-800">
                    <MarkdownMessage
                      content={message.content}
                      role="assistant"
                      onRegenerate={
                        index === lastAssistantIndex &&
                        !aiLatestMessage &&
                        previousUserMessage
                          ? () => onRegenerate(previousUserMessage.content)
                          : undefined
                      }
                    />
                  </div>
                )}
              </div>
            );
          })}

          {aiLatestMessage && (
            <div className="flex w-full justify-start">
              <div className="w-full max-w-full">
                {aiLatestMessage.content ? (
                  <MarkdownMessage
                    content={aiLatestMessage.content}
                    role="assistant"
                  />
                ) : aiLatestMessage.status === "error" ? (
                  <p className="text-sm text-red-600">
                    {aiLatestMessage.error || "Something went wrong."}
                  </p>
                ) : (
                  <div className="flex items-center gap-2 py-2 text-sm text-gray-500">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-gray-500" />
                    ApnaGPT is thinking...
                  </div>
                )}
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      )}
    </div>
  );
};

export default MessageThread;
