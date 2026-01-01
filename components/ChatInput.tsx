import { useState, KeyboardEvent } from 'react';
import { validateMessageContent } from '@/lib/validation';

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
}

const MAX_LENGTH = 5000;

export default function ChatInput({ onSend, disabled = false }: ChatInputProps) {
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSend = () => {
    if (!message.trim() || disabled) {
      return;
    }

    // Validate message content
    const validation = validateMessageContent(message.trim());
    if (!validation.success) {
      setError(validation.error.errors[0]?.message || 'Invalid message');
      return;
    }

    // Clear error and send message
    setError(null);
    onSend(message.trim());
    setMessage('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const charCount = message.length;
  const isNearLimit = charCount > MAX_LENGTH * 0.9;
  const isOverLimit = charCount > MAX_LENGTH;

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    // Enforce maximum length
    if (newValue.length <= MAX_LENGTH) {
      setMessage(newValue);
      // Clear error when user starts typing
      if (error) {
        setError(null);
      }
    }
  };

  return (
    <div className="border-t border-gray-200 bg-white p-4">
      <div className="flex gap-2">
        <div className="flex-1">
          <textarea
            value={message}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder="メッセージを入力..."
            disabled={disabled}
            className={`w-full resize-none rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 disabled:bg-gray-100 ${
              error
                ? 'border-red-500 focus:ring-red-500'
                : isOverLimit
                ? 'border-yellow-500 focus:ring-yellow-500'
                : 'border-gray-300 focus:ring-blue-500'
            }`}
            rows={1}
            style={{
              minHeight: '44px',
              maxHeight: '120px',
            }}
          />
          {error && (
            <p className="text-xs text-red-600 mt-1">{error}</p>
          )}
        </div>
        <button
          onClick={handleSend}
          disabled={disabled || !message.trim() || isOverLimit}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors self-start"
        >
          送信
        </button>
      </div>
      <div className="flex justify-between items-center mt-2">
        <p className="text-xs text-gray-500">
          Enter で送信 | Shift + Enter で改行
        </p>
        <p
          className={`text-xs ${
            isOverLimit
              ? 'text-red-600 font-semibold'
              : isNearLimit
              ? 'text-yellow-600'
              : 'text-gray-500'
          }`}
        >
          {charCount} / {MAX_LENGTH}
        </p>
      </div>
    </div>
  );
}
