import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

/**
 * Rate limiter configuration
 * - 10 requests per 1 minute per identifier
 * - Uses sliding window algorithm for smooth rate limiting
 */
export const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, '1 m'),
  analytics: true,
  prefix: '@upstash/ratelimit',
});

/**
 * Get identifier for rate limiting
 * Priority: sessionId > IP address > 'anonymous'
 */
export function getRateLimitIdentifier(
  sessionId?: string,
  ip?: string | null
): string {
  if (sessionId) {
    return `session:${sessionId}`;
  }
  if (ip) {
    return `ip:${ip}`;
  }
  return 'anonymous';
}

/**
 * Check rate limit for a request
 * Returns { success: boolean, limit: number, remaining: number, reset: Date }
 */
export async function checkRateLimit(
  sessionId?: string,
  ip?: string | null
) {
  const identifier = getRateLimitIdentifier(sessionId, ip);
  return await ratelimit.limit(identifier);
}
