// GET /api/here -> {lat, lon, zone}: about where this connection is, so the sun of the landscape rises and sets with the
// reader's own. Netlify works it out from the connection; it is rounded to the nearest half degree (some 50 km), sent
// back to the reader's own browser, and neither kept nor logged here. Without it the app goes by the time zone.
const half = x => Math.round(x * 2) / 2;
export default async (req, context) => {
  const g = (context && context.geo) || {}, ok = typeof g.latitude === 'number' && typeof g.longitude === 'number' && g.timezone;
  return Response.json(ok ? { lat: half(g.latitude), lon: half(g.longitude), zone: g.timezone } : {}, { headers: { 'cache-control': 'private, no-store' } });
};
export const config = { path: '/api/here', method: 'GET' };
