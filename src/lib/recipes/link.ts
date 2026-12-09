// Finds the first web link in shared or pasted text, such as
// "Buttermilk Pancakes https://example.com/pancakes". Used in the browser and on the server.
export function extractUrl(input: string): string | null {
  const match = input.match(/https?:\/\/[^\s<>"']+/i);
  if (!match) return null;
  try {
    const url = new URL(match[0]);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}
