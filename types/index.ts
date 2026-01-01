export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface Session {
  _id?: string;
  sessionId: string;
  createdAt: Date;
  updatedAt: Date;
  messages: Message[];
}

export interface ChatRequest {
  sessionId: string;
  message: string;
}

export interface ChatResponse {
  success: boolean;
  data?: {
    sessionId: string;
    aiMessage: Message;
  };
  error?: string;
}

export interface HistoryResponse {
  success: boolean;
  data?: {
    sessionId: string;
    messages: Message[];
  };
  error?: string;
}

export interface DeleteResponse {
  success: boolean;
  message?: string;
  error?: string;
}
