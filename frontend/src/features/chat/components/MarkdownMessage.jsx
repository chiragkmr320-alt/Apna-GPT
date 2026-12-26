
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const MarkdownMessage = ({
  content = "",
  role = "assistant",
  onRegenerate,
}) => {
  const isUser = role === "user";
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);

      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy response:", error);
    }
  };

  if (isUser) {
    return (
      <div className="whitespace-pre-wrap break-words text-sm leading-7">
        {content}
      </div>
    );
  }

  return (
    <div className="group space-y-2">
      <div className="markdown-content min-w-0 text-sm leading-7 text-gray-800">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            h1: ({ children }) => (
              <h1 className="mb-4 mt-6 text-2xl font-bold text-gray-900">{children}</h1>
            ),
            h2: ({ children }) => (
              <h2 className="mb-3 mt-5 text-xl font-semibold text-gray-900">{children}</h2>
            ),
            h3: ({ children }) => (
              <h3 className="mb-2 mt-4 text-lg font-semibold text-gray-900">{children}</h3>
            ),
            p: ({ children }) => <p className="mb-3 last:mb-0">{children}</p>,
            ul: ({ children }) => (
              <ul className="mb-4 ml-6 list-disc space-y-1">{children}</ul>
            ),
            ol: ({ children }) => (
              <ol className="mb-4 ml-6 list-decimal space-y-1">{children}</ol>
            ),
            li: ({ children }) => <li className="pl-1">{children}</li>,
            strong: ({ children }) => (
              <strong className="font-semibold text-gray-900">{children}</strong>
            ),
            blockquote: ({ children }) => (
              <blockquote className="my-4 border-l-4 border-gray-300 pl-4 italic text-gray-600">
                {children}
              </blockquote>
            ),
            a: ({ href, children }) => (
              <a href={href} target="_blank" rel="noopener noreferrer"
                className="text-blue-600 underline underline-offset-2 hover:text-blue-800">
                {children}
              </a>
            ),
            code: ({ children, className }) => {
              const isBlock = Boolean(className);
              return isBlock ? (
                <code className="block overflow-x-auto font-mono text-sm text-gray-100">
                  {children}
                </code>
              ) : (
                <code className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-[13px] text-pink-700">
                  {children}
                </code>
              );
            },
            pre: ({ children }) => (
              <pre className="my-4 overflow-x-auto rounded-xl bg-[#1e1e1e] p-4 text-sm">
                {children}
              </pre>
            ),
            table: ({ children }) => (
              <div className="my-4 overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">{children}</table>
              </div>
            ),
            th: ({ children }) => (
              <th className="border border-gray-300 bg-gray-100 px-3 py-2 font-semibold">
                {children}
              </th>
            ),
            td: ({ children }) => (
              <td className="border border-gray-300 px-3 py-2">{children}</td>
            ),
            hr: () => <hr className="my-5 border-gray-200" />,
          }}
        >
          {content}
        </ReactMarkdown>
      </div>

      {content && (
        <div className="flex items-center justify-start gap-1">
          {/* Copy button */}
          <button
            type="button"
            onClick={handleCopy}
            title={copied ? "Copied" : "Copy response"}
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-800"
          >
            {copied ? (
              <svg width="17" height="17" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="2"
                strokeLinecap="round" strokeLinejoin="round">
                <path d="m5 12 4 4L19 6" />
              </svg>
            ) : (
              <svg width="17" height="17" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="2"
                strokeLinecap="round" strokeLinejoin="round">
                <rect x="8" y="8" width="13" height="13" rx="2" />
                <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
              </svg>
            )}
          </button>

          {/* Regenerate button */}
          {onRegenerate && (
            <button
              type="button"
              onClick={onRegenerate}
              title="Regenerate response"
              className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-800"
            >
              <svg width="17" height="17" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="2"
                strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 12a9 9 0 0 1 15.36-6.36L21 8" />
                <path d="M21 3v5h-5" />
                <path d="M21 12a9 9 0 0 1-15.36 6.36L3 16" />
                <path d="M3 21v-5h5" />
              </svg>
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default MarkdownMessage;
