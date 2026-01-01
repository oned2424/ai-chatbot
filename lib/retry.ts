import { TimeoutError } from './errors';

/**
 * Retry configuration
 */
export interface RetryConfig {
  maxRetries?: number;
  baseDelay?: number;
  maxDelay?: number;
  shouldRetry?: (error: unknown) => boolean;
}

/**
 * Default retry configuration
 */
const DEFAULT_CONFIG: Required<RetryConfig> = {
  maxRetries: 3,
  baseDelay: 1000, // 1 second
  maxDelay: 10000, // 10 seconds
  shouldRetry: (error: unknown) => {
    // Retry on network errors, timeouts, and 5xx errors
    if (error instanceof TimeoutError) return true;
    if (error instanceof Error) {
      const message = error.message.toLowerCase();
      return (
        message.includes('network') ||
        message.includes('timeout') ||
        message.includes('econnreset') ||
        message.includes('enotfound') ||
        message.includes('503') ||
        message.includes('504')
      );
    }
    return false;
  },
};

/**
 * Retry a function with exponential backoff
 * @param fn - The function to retry
 * @param config - Retry configuration
 * @returns Promise with the result
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  config: RetryConfig = {}
): Promise<T> {
  const { maxRetries, baseDelay, maxDelay, shouldRetry } = {
    ...DEFAULT_CONFIG,
    ...config,
  };

  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      // Don't retry if this is the last attempt
      if (attempt === maxRetries) {
        break;
      }

      // Don't retry if shouldRetry returns false
      if (!shouldRetry(error)) {
        throw error;
      }

      // Calculate delay with exponential backoff
      const exponentialDelay = baseDelay * Math.pow(2, attempt);
      const delay = Math.min(exponentialDelay, maxDelay);

      // Add jitter to prevent thundering herd
      const jitter = Math.random() * 0.3 * delay;
      const finalDelay = delay + jitter;

      console.log(
        `Retry attempt ${attempt + 1}/${maxRetries} after ${Math.round(finalDelay)}ms`
      );

      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, finalDelay));
    }
  }

  // All retries failed
  throw lastError;
}

/**
 * Retry specifically for AI API calls
 */
export async function retryAICall<T>(fn: () => Promise<T>): Promise<T> {
  return retryWithBackoff(fn, {
    maxRetries: 3,
    baseDelay: 1000,
    maxDelay: 10000,
    shouldRetry: (error: unknown) => {
      if (error instanceof Error) {
        const message = error.message.toLowerCase();
        // Retry on rate limits, timeouts, and server errors
        return (
          message.includes('rate limit') ||
          message.includes('timeout') ||
          message.includes('503') ||
          message.includes('504') ||
          message.includes('overloaded')
        );
      }
      return false;
    },
  });
}

/**
 * Retry specifically for database operations
 */
export async function retryDBOperation<T>(fn: () => Promise<T>): Promise<T> {
  return retryWithBackoff(fn, {
    maxRetries: 2,
    baseDelay: 500,
    maxDelay: 5000,
    shouldRetry: (error: unknown) => {
      if (error instanceof Error) {
        const message = error.message.toLowerCase();
        // Retry on connection errors and timeouts
        return (
          message.includes('connection') ||
          message.includes('timeout') ||
          message.includes('econnreset')
        );
      }
      return false;
    },
  });
}
