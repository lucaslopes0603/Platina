export function isYouTubeVideoURL(value) {
  try {
    const u = new URL(value);
    if (u.protocol !== 'https:' || u.username || u.password || u.port) return false;
    if (['youtube.com', 'www.youtube.com'].includes(u.hostname))
      return u.pathname === '/watch' && /^[a-zA-Z0-9_-]{11}$/.test(u.searchParams.get('v') || '');
    return u.hostname === 'youtu.be' && /^\/[a-zA-Z0-9_-]{11}$/.test(u.pathname);
  } catch { return false; }
}
