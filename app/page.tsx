'use client';

import { useState, useEffect } from 'react';
import { Message } from '@/types';
import { generateSessionId } from '@/lib/utils';
import ChatHistory from '@/components/ChatHistory';
import ChatInput from '@/components/ChatInput';
import DeleteButton from '@/components/DeleteButton';

export default function Home() {
  const [sessionId, setSessionId] = useState<string>('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize session ID on mount
  useEffect(() => {
    const storedSessionId = localStorage.getItem('chatbot-session-id');
    if (storedSessionId) {
      setSessionId(storedSessionId);
      loadHistory(storedSessionId);
    } else {
      const newSessionId = generateSessionId();
      setSessionId(newSessionId);
      localStorage.setItem('chatbot-session-id', newSessionId);
    }
  }, []);

  // Load chat history
  const loadHistory = async (sid: string) => {
    try {
      const response = await fetch(`/api/chat/history?sessionId=${sid}`);
      const data = await response.json();

      if (data.success && data.data) {
        setMessages(data.data.messages);
      }
    } catch (err) {
      console.error('Failed to load history:', err);
    }
  };

  // Send message
  const handleSendMessage = async (content: string) => {
    if (!sessionId) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId,
          message: content,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to send message');
      }

      // Reload history to get the latest messages
      await loadHistory(sessionId);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to send message';
      setError(errorMessage);
      console.error('Error sending message:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Delete session
  const handleDeleteSession = async () => {
    if (!sessionId) return;

    try {
      await fetch(`/api/chat?sessionId=${sessionId}`, {
        method: 'DELETE',
      });

      // Create new session
      const newSessionId = generateSessionId();
      setSessionId(newSessionId);
      localStorage.setItem('chatbot-session-id', newSessionId);
      setMessages([]);
      setError(null);
    } catch (err) {
      console.error('Failed to delete session:', err);
      setError('Failed to delete session');
    }
  };

  return (
    <div className="flex flex-col h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">AI チャットボット</h1>
            <p className="text-sm text-gray-500 mt-1">シンプルなチャットインターフェース</p>
          </div>
          <DeleteButton onDelete={handleDeleteSession} disabled={isLoading} />
        </div>
      </header>

      {/* Error message */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 mx-4 mt-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Chat area */}
      <ChatHistory messages={messages} isLoading={isLoading} />

      {/* Input area */}
      <ChatInput onSend={handleSendMessage} disabled={isLoading} />
    </div>
  );
}
