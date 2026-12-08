export async function api(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('token');
  const apiUrl = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
  let res;

  try {
    res = await fetch(apiUrl + '/api' + path, {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    throw new Error(`Cannot reach the Huddle API at ${apiUrl || window.location.origin}. Check the deployment and VITE_API_URL.`);
  }

  const responseText = await res.text();
  let data = {};
  try {
    data = responseText ? JSON.parse(responseText) : {};
  } catch {
    // Vercel may return an HTML error page instead of the API's JSON response.
  }

  if (!res.ok) {
    const detail = data.error || responseText.slice(0, 180).replace(/\s+/g, ' ').trim();
    throw new Error(detail
      ? `API error ${res.status}: ${detail}`
      : `API error ${res.status}: ${res.statusText || 'Request failed'}`);
  }

  if (!responseText) return {};
  if (typeof data !== 'object' || data === null) {
    throw new Error('The Huddle API returned an unexpected response.');
  }
  return data;
}
