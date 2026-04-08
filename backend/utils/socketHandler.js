const socketHandler = (io) => {
  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // Join a place room to receive queue updates
    socket.on('join_place', (placeId) => {
      socket.join(`place_${placeId}`);
      console.log(`Socket ${socket.id} joined place_${placeId}`);
    });

    socket.on('leave_place', (placeId) => {
      socket.leave(`place_${placeId}`);
    });

    // Join user's personal room for notifications
    socket.on('join_user', (userId) => {
      socket.join(`user_${userId}`);
      console.log(`Socket ${socket.id} joined user_${userId}`);
    });

    socket.on('disconnect', () => {
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });
};

module.exports = socketHandler;
