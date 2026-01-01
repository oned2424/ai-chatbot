import Anthropic from '@anthropic-ai/sdk';
import { Message } from '@/types';
import { AIAPIError, ValidationError } from './errors';
import { retryAICall } from './retry';

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
});

/**
 * Get AI response from Claude API
 * @param messages - Array of conversation messages
 * @returns AI response text
 */
export async function getAIResponse(messages: Message[]): Promise<string> {
  try {
    // Filter out messages without content and map to Anthropic format
    const formattedMessages = messages
      .filter(msg => msg.content && msg.content.trim().length > 0)
      .map(msg => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
      }));

    if (formattedMessages.length === 0) {
      throw new ValidationError('No valid messages to process');
    }

    // Call AI API with retry logic
    const response = await retryAICall(() =>
      client.messages.create(
        {
          model: 'claude-3-haiku-20240307',
          max_tokens: 1024,
          messages: formattedMessages,
        },
        {
          timeout: 30000, // 30 seconds timeout
        }
      )
    );

    // Extract text from response
    const textContent = response.content.find(block => block.type === 'text');
    if (!textContent || textContent.type !== 'text') {
      throw new AIAPIError('No text response from AI', 500);
    }

    return textContent.text;
  } catch (error) {
    // Re-throw known errors
    if (error instanceof ValidationError || error instanceof AIAPIError) {
      throw error;
    }

    // Handle Anthropic API errors
    if (error instanceof Anthropic.APIError) {
      const statusCode = error.status || 500;
      throw new AIAPIError(
        `AI API error: ${error.message}`,
        statusCode,
        { originalError: error.name }
      );
    }

    // Handle unknown errors
    console.error('Unexpected error in AI client:', error);
    throw new AIAPIError(
      'Failed to get AI response',
      500,
      { originalError: error instanceof Error ? error.message : 'Unknown error' }
    );
  }
}
