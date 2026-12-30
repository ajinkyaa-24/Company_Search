// Kept in its own file because both the browser and the server use it.
export const MAX_QUERY_LENGTH = 100;

// Counts an emoji as one character, as a person would.
export const isTooLong = (query: string) => [...query].length > MAX_QUERY_LENGTH;
