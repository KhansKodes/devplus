export async function requestJson(url, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 16000);
  try {
    const response = await fetch(url, { ...options, signal: options.signal || controller.signal });
    if (!response.ok) {
      if ([403, 429].includes(response.status))
        throw new Error('API rate limit reached. Try again later or use cached data.');
      throw new Error(`Request failed (${response.status}).`);
    }
    return await response.json();
  } catch (error) {
    if (error.name === 'AbortError') throw new Error('The request timed out.');
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
