import { Server } from 'socket.io';
import { verifyToken } from '../utils/jwt.js';
import User from '../models/user.model.js';

let io;

// Track active users per board: boardId -> Map<socketId, userInfo>
const boardUsers = new Map();

export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      credentials: true,
    },
  });

  // Auth middleware for Socket.IO
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Authentication error'));

      const decoded = verifyToken(token);
      const user = await User.findById(decoded.id).select('name email');
      if (!user) return next(new Error('User not found'));

      socket.user = user;
      next();
    } catch (err) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id} (${socket.user.name})`);

    // Join a board room
    socket.on('join-board', (boardId) => {
      socket.join(boardId);

      if (!boardUsers.has(boardId)) boardUsers.set(boardId, new Map());
      boardUsers.get(boardId).set(socket.id, {
        _id: socket.user._id,
        name: socket.user.name,
        email: socket.user.email,
      });

      // Notify others a user joined
      socket.to(boardId).emit('user-joined', {
        user: { _id: socket.user._id, name: socket.user.name },
        activeUsers: Array.from(boardUsers.get(boardId).values()),
      });

      // Send active users to the joining client
      socket.emit('active-users', Array.from(boardUsers.get(boardId).values()));

      console.log(`📋 ${socket.user.name} joined board ${boardId}`);
    });

    // Leave a board room
    socket.on('leave-board', (boardId) => {
      socket.leave(boardId);
      removeUserFromBoard(socket, boardId);
    });

    // Card events — broadcast to everyone else in the board
    socket.on('card-created', ({ boardId, card }) => {
      socket.to(boardId).emit('card-created', { card });
    });

    socket.on('card-updated', ({ boardId, card }) => {
      socket.to(boardId).emit('card-updated', { card });
    });

    socket.on('card-deleted', ({ boardId, cardId, columnId }) => {
      socket.to(boardId).emit('card-deleted', { cardId, columnId });
    });

    socket.on('card-moved', ({ boardId, card, sourceColumnId, targetColumnId }) => {
      socket.to(boardId).emit('card-moved', { card, sourceColumnId, targetColumnId });
    });

    // Column events
    socket.on('column-created', ({ boardId, column }) => {
      socket.to(boardId).emit('column-created', { column });
    });

    socket.on('column-updated', ({ boardId, column }) => {
      socket.to(boardId).emit('column-updated', { column });
    });

    socket.on('column-deleted', ({ boardId, columnId }) => {
      socket.to(boardId).emit('column-deleted', { columnId });
    });

    // Board updated
    socket.on('board-updated', ({ boardId, board }) => {
      socket.to(boardId).emit('board-updated', { board });
    });

    // Disconnect
    socket.on('disconnect', () => {
      console.log(`🔌 Socket disconnected: ${socket.id}`);
      boardUsers.forEach((users, boardId) => {
        if (users.has(socket.id)) {
          removeUserFromBoard(socket, boardId);
        }
      });
    });
  });

  return io;
};

const removeUserFromBoard = (socket, boardId) => {
  if (boardUsers.has(boardId)) {
    boardUsers.get(boardId).delete(socket.id);
    if (boardUsers.get(boardId).size === 0) {
      boardUsers.delete(boardId);
    } else {
      socket.to(boardId).emit('user-left', {
        user: { _id: socket.user._id, name: socket.user.name },
        activeUsers: Array.from(boardUsers.get(boardId).values()),
      });
    }
  }
};

export const getIO = () => {
  if (!io) throw new Error('Socket.IO not initialized');
  return io;
};
