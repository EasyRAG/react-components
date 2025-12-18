// src/components/ChatBox.tsx
import React, { useState, useRef, FormEvent, useEffect } from 'react';
import { themeBase, themeMinimalBase } from "../styles/theme";

export interface Message {
  id: number | string;
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatBoxProps {
  // Authentication
  token: string;
  apiUrl?: string;
  
  // Dataset
  datasetId: string;
  
  // Filters
  filters?: Array<{ key: string; match: { value: any } }>;
  
  // Streaming
  stream?: boolean;
  
  // Callbacks
  onMessage?: (message: Message) => void;
  onError?: (error: Error) => void;
  onStreamStart?: () => void;
  onStreamEnd?: () => void;
  
  // Customization
  className?: string;
  theme?: 'default' | 'minimal' | 'custom';
  customStyles?: {
    container?: string;
    messagesContainer?: string;
    messageUser?: string;
    messageAssistant?: string;
    form?: string;
    input?: string;
    button?: string;
    error?: string;
    emptyState?: string;
  };
  
  // UI customization
  labels?: {
    placeholder?: string;
    buttonSend?: string;
    buttonSending?: string;
    emptyState?: string;
  };
  
  // Display options
  maxHeight?: string;
  showTimestamp?: boolean;
  
  // Branding
  showPoweredBy?: boolean;
  poweredByUrl?: string;
  
  // Initial messages
  initialMessages?: Message[];
}

const DEFAULT_API_URL = 'https://api.easyrag.com/v1';

export const ChatBox: React.FC<ChatBoxProps> = ({
  token,
  apiUrl = DEFAULT_API_URL,
  datasetId,
  filters = [],
  stream = true,
  onMessage,
  onError,
  onStreamStart,
  onStreamEnd,
  className = '',
  theme = 'default',
  customStyles = {},
  labels = {},
  maxHeight = '400px',
  showTimestamp = false,
  showPoweredBy = true,
  poweredByUrl = 'https://easyrag.com',
  initialMessages = [],
}) => {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const msgIdRef = useRef(0);

  const nextId = () => {
    msgIdRef.current += 1;
    return msgIdRef.current;
  };

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleStreamingQuery = async (question: string): Promise<void> => {
    const res = await fetch(`${apiUrl}/query`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        datasetId,
        question,
        filters,
        stream: true,
      }),
    });

    if (!res.ok || !res.body) {
      throw new Error(`Query failed: ${res.status}`);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';

    const assistantMsgId = nextId();
    const assistantMsg: Message = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
    };

    setMessages((prev) => [...prev, assistantMsg]);

    if (onStreamStart) {
      onStreamStart();
    }

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      let boundary;
      while ((boundary = buffer.indexOf('\n\n')) !== -1) {
        const chunk = buffer.slice(0, boundary).trim();
        buffer = buffer.slice(boundary + 2);

        if (!chunk.startsWith('data:')) continue;

        const json = chunk.slice('data:'.length).trim();
        if (!json) continue;

        let payload;
        try {
          payload = JSON.parse(json);
        } catch {
          continue;
        }

        if (payload.delta) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMsgId
                ? { ...m, content: m.content + payload.delta }
                : m
            )
          );
        } else if (payload.done) {
          // Stream complete
        } else if (payload.error) {
          throw new Error(payload.error);
        }
      }
    }

    if (onStreamEnd) {
      onStreamEnd();
    }
  };

  const handleNonStreamingQuery = async (question: string): Promise<void> => {
    const res = await fetch(`${apiUrl}/query`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        datasetId,
        question,
        filters,
        stream: false,
      }),
    });

    if (!res.ok) {
      throw new Error(`Query failed: ${res.status}`);
    }

    const data = await res.json();
    const answer = data.data?.result || data.result || 'No response';

    const assistantMsg: Message = {
      id: nextId(),
      role: 'assistant',
      content: answer,
    };

    setMessages((prev) => [...prev, assistantMsg]);

    if (onMessage) {
      onMessage(assistantMsg);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !token) return;

    const question = input.trim();
    setInput('');

    const userMsg: Message = {
      id: nextId(),
      role: 'user',
      content: question,
    };

    setMessages((prev) => [...prev, userMsg]);
    setSending(true);
    setError(null);

    if (onMessage) {
      onMessage(userMsg);
    }

    try {
      if (stream) {
        await handleStreamingQuery(question);
      } else {
        await handleNonStreamingQuery(question);
      }
    } catch (err: any) {
      console.error('Chat error', err);
      setError(err.message || 'Query failed');
      
      const errorMsg: Message = {
        id: nextId(),
        role: 'assistant',
        content: 'Sorry, something went wrong. Please try again.',
      };
      setMessages((prev) => [...prev, errorMsg]);

      if (onError) {
        onError(err);
      }
    } finally {
      setSending(false);
    }
  };

  // Theme styles
const getThemeStyles = () => {
  if (theme === "custom") {
    return {
      container: customStyles.container || "",
      messagesContainer: customStyles.messagesContainer || "",
      messageUser: customStyles.messageUser || "",
      messageAssistant: customStyles.messageAssistant || "",
      form: customStyles.form || "",
      input: customStyles.input || "",
      button: customStyles.button || "",
      error: customStyles.error || "",
      emptyState: customStyles.emptyState || "",
    };
  }

  if (theme === "minimal") {
    return {
      container: themeMinimalBase.section,
      messagesContainer:
        "flex flex-col gap-2 border border-slate-200 bg-slate-50 p-3 text-xs max-h-60 overflow-y-auto rounded-lg",
      messageUser:
        "max-w-[80%] ml-auto rounded bg-black text-white px-3 py-2 text-xs",
      messageAssistant:
        "max-w-[80%] mr-auto rounded bg-white border border-slate-200 px-3 py-2 text-xs text-slate-800",
      form: "mt-3 flex gap-2",
      input:
        "flex-1 border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-slate-400 rounded",
      button:
        "cursor-pointer bg-black px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 rounded",
      error: themeMinimalBase.error,
      emptyState: "text-xs text-slate-500 py-6 text-center",
    };
  }

  // default (Playground look)
  return {
    container: themeBase.section,
    messagesContainer:
      "flex flex-col gap-3 border border-tahuna-sands-300 bg-tahuna-sands-50 p-3 text-xs max-h-60 overflow-y-auto",
    messageUser:
      "max-w-[80%] ml-auto rounded bg-black text-white px-3 py-2 text-xs",
    messageAssistant:
      "max-w-[80%] mr-auto rounded bg-white border border-tahuna-sands-300 px-3 py-2 text-xs text-slate-800",
    form: "mt-4 flex gap-2",
    input:
      "flex-1 border border-tahuna-sands-300 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-tahuna-sands-900",
    button:
      "cursor-pointer bg-black px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60",
    error: themeBase.error,
    emptyState: "text-xs text-slate-500 py-6",
  };
};

  const styles = getThemeStyles();

  const placeholderText = labels.placeholder || 'Ask a question about your documents...';
  const buttonSendText = labels.buttonSend || 'Send';
  const buttonSendingText = labels.buttonSending || 'Sending...';
  const emptyStateText = labels.emptyState || 'No messages yet. Start a conversation!';

  return (
    <div className={`easyrag-chat-box ${styles.container} ${className}`}>
      <div className={styles.messagesContainer} style={{ maxHeight }}>
        {messages.length === 0 ? (
          <div className={styles.emptyState}>{emptyStateText}</div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={
                  msg.role === 'user' ? styles.messageUser : styles.messageAssistant
                }
              >
                <p className="whitespace-pre-wrap">
                  {msg.content || (
                    <span className="inline-block w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin" />
                  )}
                </p>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {error && <p className={styles.error}>{error}</p>}

      <form onSubmit={handleSubmit} className={styles.form}>
        <input
          type="text"
          className={styles.input}
          placeholder={placeholderText}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={!token || sending}
        />
        <button
          type="submit"
          disabled={!token || sending || !input.trim()}
          className={styles.button}
        >
          {sending ? buttonSendingText : buttonSendText}
        </button>
      </form>

      {showPoweredBy && (
        <div className="mt-3 text-center">
          <a
            href={poweredByUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[9px] text-gray-500 hover:text-gray-700 transition"
          >
            Powered by <span className="font-medium">EasyRAG</span>
          </a>
        </div>
      )}
    </div>
  );
};