/**
 * Retries a dynamic ES module import with linear backoff so transient dev-server
 * reloads or brief network drops do not crash React.lazy boundaries.
 */
export async function importWithRetry<T>(
  loader: () => Promise<T>,
  maxAttempts = 3,
  retryDelayMs = 220
): Promise<T> {
  const attempts = Math.max(1, Math.floor(maxAttempts));
  let lastError: unknown;

  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      return await loader();
    } catch (error) {
      lastError = error;
      if (attempt < attempts && retryDelayMs > 0) {
        await new Promise((resolve) => setTimeout(resolve, retryDelayMs * attempt));
      }
    }
  }

  throw lastError;
}
