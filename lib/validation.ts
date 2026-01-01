import { z } from 'zod';

/**
 * Session ID validation schema (UUID format)
 * Prevents NoSQL injection by ensuring sessionId is a valid UUID string
 */
export const sessionIdSchema = z
  .string()
  .uuid('Invalid session ID format. Must be a valid UUID.')
  .refine(
    (id) => typeof id === 'string' && !/[\$\{\}\[\]]/.test(id),
    'Session ID contains invalid characters'
  );

/**
 * Message content validation schema
 */
export const messageContentSchema = z
  .string()
  .min(1, 'Message cannot be empty')
  .max(5000, 'Message is too long (maximum 5000 characters)')
  .refine(
    (msg) => msg.trim().length > 0,
    'Message cannot contain only whitespace'
  )
  .refine(
    (msg) => !/<script|<iframe|javascript:|onerror=/i.test(msg),
    'Message contains potentially unsafe content'
  );

/**
 * Chat request validation schema
 */
export const chatRequestSchema = z.object({
  sessionId: sessionIdSchema,
  message: messageContentSchema,
});

/**
 * Session ID query parameter validation
 */
export const sessionIdQuerySchema = z.object({
  sessionId: sessionIdSchema,
});

/**
 * Validate chat request
 */
export function validateChatRequest(data: unknown) {
  return chatRequestSchema.safeParse(data);
}

/**
 * Validate session ID
 */
export function validateSessionId(sessionId: unknown) {
  return sessionIdSchema.safeParse(sessionId);
}

/**
 * Validate message content
 */
export function validateMessageContent(message: unknown) {
  return messageContentSchema.safeParse(message);
}
