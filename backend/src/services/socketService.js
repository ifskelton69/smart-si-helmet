const logger = require('../utils/logger');

let ioInstance = null;

function initSocket(io) {
  ioInstance = io;

  io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.id}`);

    socket.on('join:user', (userId) => {
      if (userId) {
        socket.join(`user:${userId}`);
      }
    });

    socket.on('join:helmet', (helmetId) => {
      if (helmetId) {
        socket.join(`helmet:${helmetId}`);
      }
    });

    socket.on('join:admin', () => {
      socket.join('admin');
    });

    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${socket.id}`);
    });
  });
}

function getIO() {
  return ioInstance;
}

function emitSensorUpdate(helmetId, ownerId, reading) {
  if (!ioInstance) return;
  ioInstance.to(`helmet:${helmetId}`).emit('sensor:update', reading);
  ioInstance.to(`user:${ownerId}`).emit('sensor:update', reading);
}

function emitHelmetStatus(helmet) {
  if (!ioInstance || !helmet) return;
  ioInstance.to(`helmet:${helmet._id}`).emit('helmet:status', helmet);
  ioInstance.to(`user:${helmet.ownerId}`).emit('helmet:status', helmet);
  ioInstance.to('admin').emit('admin:helmet:status', helmet);
}

function emitAccidentEvent(event, eventType = 'accident:detected') {
  if (!ioInstance || !event) return;
  ioInstance.to(`user:${event.ownerId}`).emit(eventType, event);
  ioInstance.to(`helmet:${event.helmetId}`).emit(eventType, event);
  ioInstance.to('admin').emit(eventType, event);
}

module.exports = {
  initSocket,
  getIO,
  emitSensorUpdate,
  emitHelmetStatus,
  emitAccidentEvent,
};
