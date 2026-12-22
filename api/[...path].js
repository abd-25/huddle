export default async function handler(req, res) {
  let app;
  let connectDatabase;

  // Load the Express app lazily so module/dependency initialization errors
  // are reported as JSON instead of an opaque FUNCTION_INVOCATION_FAILED.
  try {
    [{ default: app }, { connectDatabase }] = await Promise.all([
      import('../server/src/app.js'),
      import('../server/src/database.js'),
    ]);
  } catch (error) {
    console.error('[huddle-api] Failed to initialize API modules:', error);
    return res.status(500).json({ error: 'API initialization failed' });
  }

  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    console.error('[huddle-api] JWT_SECRET must be set to a secure value of at least 32 characters');
    return res.status(500).json({ error: 'Server configuration error' });
  }

  try {
    await connectDatabase();
  } catch (error) {
    console.error('[huddle-api] MongoDB connection failed:', error);
    return res.status(503).json({ error: 'Database unavailable' });
  }

  return app(req, res);
}
