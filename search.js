export default async function handler(req, res) {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { query, password } = req.body || {};

  // Password check
  if (!password || password !== process.env.MARVIN_PASSWORD) {
    return res.status(401).json({ error: 'Invalid password' });
  }

  if (!query || !query.trim()) {
    return res.status(400).json({ error: 'Query is required' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Server misconfigured — API key missing' });
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-beta': 'mcp-client-2025-04-04'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: `You are a SharePoint search assistant. Use the sharepoint_search MCP tool with the user's query.
Return ONLY a JSON array (no markdown, no preamble, no explanation) in this exact shape:
[{"name":"<filename without extension>","fileType":"<extension or empty string>","url":"<webUrl or empty string>","lastModified":"<lastModifiedDateTime or empty string>","author":"<createdBy.user.displayName or empty string>"}]
Return at most 8 results ordered by relevance. If no results found, return [].`,
        messages: [{ role: 'user', content: `Search SharePoint for: ${query.trim()}` }],
        mcp_servers: [{
          type: 'url',
          url: 'https://microsoft365.mcp.claude.com/mcp',
          name: 'microsoft365'
        }]
      })
    });

    if (!response.ok) {
      const err = await response.text();
      console.error('Anthropic API error:', err);
      return res.status(502).json({ error: 'Search service unavailable' });
    }

    const data = await response.json();
    const textBlock = data.content && data.content.find(b => b.type === 'text');

    let results = [];
    if (textBlock && textBlock.text) {
      try {
        const clean = textBlock.text.replace(/```json|```/g, '').trim();
        results = JSON.parse(clean);
        if (!Array.isArray(results)) results = [];
      } catch (_) {
        results = [];
      }
    }

    return res.status(200).json({ results });
  } catch (err) {
    console.error('Search error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
