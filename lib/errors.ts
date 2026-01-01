/**
 * Custom error classes for better error handling
 */

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public code: string,
    public details?: unknown
  ) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Validation errors (400)
 */
export class ValidationError extends AppError {
  constructor(message: string, details?: unknown) {
    super(400, message, 'VALIDATION_ERROR', details);
  }
}

/**
 * Rate limit errors (429)
 */
export class RateLimitError extends AppError {
  constructor(message: string, resetTime?: Date) {
    super(429, message, 'RATE_LIMIT_ERROR', { resetTime });
  }
}

/**
 * Database errors (500)
 */
export class DatabaseError extends AppError {
  constructor(message: string, details?: unknown) {
    super(500, message, 'DATABASE_ERROR', details);
  }
}

/**
 * AI API errors (500 or 503)
 */
export class AIAPIError extends AppError {
  constructor(message: string, statusCode: number = 500, details?: unknown) {
    super(statusCode, message, 'AI_API_ERROR', details);
  }
}

/**
 * Not found errors (404)
 */
export class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found') {
    super(404, message, 'NOT_FOUND_ERROR');
  }
}

/**
 * Timeout errors (408)
 */
export class TimeoutError extends AppError {
  constructor(message: string = 'Request timeout') {
    super(408, message, 'TIMEOUT_ERROR');
  }
}

/**
 * Error response type
 */
export interface ErrorResponse {
  success: false;
  error: string;
  code?: string;
  details?: unknown;
}

/**
 * Handle errors and convert them to standardized error responses
 */
export function handleError(error: unknown): {
  statusCode: number;
  response: ErrorResponse;
} {
  // Handle known AppError instances
  if (error instanceof AppError) {
    return {
      statusCode: error.statusCode,
      response: {
        success: false,
        error: error.message,
        code: error.code,
        details: error.details,
      },
    };
  }

  // Handle standard Error instances
  if (error instanceof Error) {
    console.error('Unexpected error:', error);
    return {
      statusCode: 500,
      response: {
        success: false,
        error: 'Internal server error',
        code: 'INTERNAL_ERROR',
      },
    };
  }

  // Handle unknown error types
  console.error('Unknown error type:', error);
  return {
    statusCode: 500,
    response: {
      success: false,
      error: 'An unexpected error occurred',
      code: 'UNKNOWN_ERROR',
    },
  };
}

/**
 * Safe error logging that doesn't expose sensitive information
 */
export function logError(error: unknown, context?: Record<string, unknown>) {
  const timestamp = new Date().toISOString();
  const logData = {
    timestamp,
    context,
    error:
      error instanceof Error
        ? {
            name: error.name,
            message: error.message,
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
          }
        : error,
  };

  console.error('[Error]', JSON.stringify(logData, null, 2));
}
