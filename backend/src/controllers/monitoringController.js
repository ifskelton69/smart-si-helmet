const config = require('../config/env');
const db = require('../services/dataAccess');

async function resolveAuthorizedHelmet(req, res) {
  const helmet =
    (await db.findHelmetById(req.params.helmetId)) ||
    (await db.findHelmetBySerial(req.params.helmetId));

  if (!helmet) {
    res.status(404).json({ message: 'Helmet not found.' });
    return null;
  }
  if (helmet.ownerId !== req.user._id && req.user.role !== 'admin') {
    res.status(403).json({ message: 'Access denied for this helmet telemetry.' });
    return null;
  }
  return helmet;
}

exports.getLatestMonitoring = async (req, res, next) => {
  try {
    const helmet = await resolveAuthorizedHelmet(req, res);
    if (!helmet) return;

    const requestedMode = req.query.mode || helmet.settings?.dataMode || (config.demoMode ? 'demo' : 'live');
    const isDemoData = requestedMode === 'demo';

    const latest = await db.getLatestSensorReading(helmet._id, { isDemoData });
    const history = await db.getSensorHistory(helmet._id, { limit: 24, isDemoData });

    res.json({
      helmet,
      mode: requestedMode,
      isDemoData,
      latest,
      history,
      serverTime: new Date().toISOString(),
    });
  } catch (err) {
    next(err);
  }
};

exports.getMonitoringHistory = async (req, res, next) => {
  try {
    const helmet = await resolveAuthorizedHelmet(req, res);
    if (!helmet) return;

    const limit = Math.min(Math.max(Number(req.query.limit) || 40, 1), 200);
    const requestedMode = req.query.mode || helmet.settings?.dataMode || (config.demoMode ? 'demo' : 'live');
    const isDemoData = requestedMode === 'demo';

    const history = await db.getSensorHistory(helmet._id, { limit, isDemoData });

    res.json({
      helmetId: helmet._id,
      serialNumber: helmet.serialNumber,
      mode: requestedMode,
      isDemoData,
      count: history.length,
      history,
    });
  } catch (err) {
    next(err);
  }
};
