const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const withRetry = async (task, { attempts = 2, delayMs = 250 } = {}) => {
  let lastError;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await task();
    } catch (error) {
      lastError = error;

      if (attempt < attempts) {
        await wait(delayMs * attempt);
      }
    }
  }

  throw lastError;
};

