function requireAdmin(req, res, next) {
  const configuredKey = process.env.ADMIN_ACCESS_KEY?.trim();
  const providedKey = req.header('x-admin-key')?.trim();

  if (!configuredKey) {
    if (process.env.NODE_ENV === 'production') {
      return res.status(503).json({
        success: false,
        error: 'Admin access is not configured on this server.',
      });
    }

    return next();
  }

  if (!providedKey) {
    return res.status(401).json({
      success: false,
      error: 'Admin access key required.',
    });
  }

  if (providedKey !== configuredKey) {
    return res.status(403).json({
      success: false,
      error: 'Invalid admin access key.',
    });
  }

  next();
}

module.exports = { requireAdmin };
