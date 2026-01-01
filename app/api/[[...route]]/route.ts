import { Hono } from 'hono';
import { handle } from 'hono/vercel';
import clientPromise from '@/lib/mongodb';
import { getAIResponse } from '@/lib/ai-client';
import { generateMessageId } from '@/lib/utils';
import { validateChatRequest, validateSessionId } from '@/lib/validation';
import { checkRateLimit } from '@/lib/ratelimit';
import {
  handleError,
  logError,
  ValidationError,
  RateLimitError,
  DatabaseError,
  AIAPIError,
} from '@/lib/errors';
import { Message, Session, ChatRequest, ChatResponse, HistoryResponse, DeleteResponse } from '@/types';

export const runtime = 'nodejs';

const app = new Hono().basePath('/api');

// POST /api/chat - Send a message and get AI response
app.post('/chat', async (c) => {
  let body: any;
  try {
    body = await c.req.json();

    // Validate request body
    const validation = validateChatRequest(body);
    if (!validation.success) {
      throw new ValidationError(
        validation.error.errors[0]?.message || 'Validation failed',
        validation.error.errors
      );
    }

    const { sessionId, message } = validation.data;

    // Check rate limit
    const ip = c.req.header('x-forwarded-for') || c.req.header('x-real-ip');
    const { success: rateLimitSuccess, limit, remaining, reset } = await checkRateLimit(sessionId, ip);

    if (!rateLimitSuccess) {
      throw new RateLimitError(
        `Rate limit exceeded. Please try again after ${new Date(reset).toLocaleTimeString()}.`,
        new Date(reset)
      );
    }

    const client = await clientPromise;
    const db = client.db('chatbot');
    const sessions = db.collection<Session>('sessions');

    // Create user message
    const userMessage: Message = {
      id: generateMessageId(),
      role: 'user',
      content: message,
      timestamp: new Date(),
    };

    // Get or create session
    let session = await sessions.findOne({ sessionId });

    if (!session) {
      // Create new session
      session = {
        sessionId,
        createdAt: new Date(),
        updatedAt: new Date(),
        messages: [userMessage],
      };
      await sessions.insertOne(session);
    } else {
      // Update existing session with user message
      await sessions.updateOne(
        { sessionId },
        {
          $push: { messages: userMessage },
          $set: { updatedAt: new Date() },
        }
      );
    }

    // Get AI response
    const allMessages = session.messages ? [...session.messages, userMessage] : [userMessage];
    const aiResponseText = await getAIResponse(allMessages);

    // Create AI message
    const aiMessage: Message = {
      id: generateMessageId(),
      role: 'assistant',
      content: aiResponseText,
      timestamp: new Date(),
    };

    // Save AI message to database
    await sessions.updateOne(
      { sessionId },
      {
        $push: { messages: aiMessage },
        $set: { updatedAt: new Date() },
      }
    );

    return c.json<ChatResponse>({
      success: true,
      data: {
        sessionId,
        aiMessage,
      },
    });
  } catch (error) {
    logError(error, { endpoint: '/api/chat', sessionId: body?.sessionId });
    const { statusCode, response } = handleError(error);
    return c.json<ChatResponse>(response, statusCode);
  }
});

// GET /api/chat/history - Get chat history for a session
app.get('/chat/history', async (c) => {
  try {
    const sessionId = c.req.query('sessionId');

    // Validate session ID
    const validation = validateSessionId(sessionId);
    if (!validation.success) {
      throw new ValidationError(
        validation.error.errors[0]?.message || 'Invalid session ID',
        validation.error.errors
      );
    }

    const client = await clientPromise;
    const db = client.db('chatbot');
    const sessions = db.collection<Session>('sessions');

    const session = await sessions.findOne({ sessionId: validation.data });

    if (!session) {
      // Return empty messages for new session
      return c.json<HistoryResponse>({
        success: true,
        data: {
          sessionId: validation.data,
          messages: [],
        },
      });
    }

    return c.json<HistoryResponse>({
      success: true,
      data: {
        sessionId: validation.data,
        messages: session.messages || [],
      },
    });
  } catch (error) {
    logError(error, { endpoint: '/api/chat/history', sessionId });
    const { statusCode, response } = handleError(error);
    return c.json<HistoryResponse>(response, statusCode);
  }
});

// DELETE /api/chat - Delete a session
app.delete('/chat', async (c) => {
  try {
    const sessionId = c.req.query('sessionId');

    // Validate session ID
    const validation = validateSessionId(sessionId);
    if (!validation.success) {
      throw new ValidationError(
        validation.error.errors[0]?.message || 'Invalid session ID',
        validation.error.errors
      );
    }

    const client = await clientPromise;
    const db = client.db('chatbot');
    const sessions = db.collection<Session>('sessions');

    await sessions.deleteOne({ sessionId: validation.data });

    return c.json<DeleteResponse>({
      success: true,
      message: 'Session deleted successfully',
    });
  } catch (error) {
    logError(error, { endpoint: '/api/chat (DELETE)', sessionId });
    const { statusCode, response } = handleError(error);
    return c.json<DeleteResponse>(response, statusCode);
  }
});

export const GET = handle(app);
export const POST = handle(app);
export const DELETE = handle(app);
