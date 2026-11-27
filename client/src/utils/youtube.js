/**
 * Extracts the 11-character YouTube video ID from standard watch, short,
 * embed, live, or youtu.be URLs. Returns null if not a valid YouTube URL.
 */
export const getYouTubeId = (url) => {
  if (!url || typeof url !== "string") return null;
  const trimmed = url.trim();
  const patterns = [
    /youtu\.be\/([^?&/#]+)/,
    /[?&]v=([^?&/#]+)/,
    /\/(?:embed|v|shorts|live)\/([^?&/#]+)/,
  ];
  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match && match[1]) return match[1];
  }
  return null;
};
