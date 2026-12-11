/** Only the configured deployment origin is trusted; never infer it from Host headers. */
export function resolveAuthOrigin(value: string | undefined): string {
  if (!value) throw new Error('BETTER_AUTH_URL is required')
  const url = new URL(value)
  if (url.username || url.password || url.pathname !== '/' || url.search || url.hash) throw new Error('Invalid authentication origin')
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && ['localhost','127.0.0.1'].includes(url.hostname))) throw new Error('HTTPS required')
  return url.origin
}
