// Pages can serve retained assets for a week after deletion. Answer before
// static asset lookup, including for the linked downloads and share image.
export function onRequest() {
  return new Response(null, { status: 410, headers: { "Cache-Control": "no-store" } });
}
