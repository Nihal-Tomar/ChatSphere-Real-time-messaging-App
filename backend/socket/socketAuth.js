import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import User from '../models/User.model.js';

/**
 * Socket.IO authentication middleware
 * Verifies the JWT passed in the handshake auth object
 */
export const socketAuth = async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication token missing'));

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const userId = typeof decoded.id === 'object' && decoded.id.data
      ? Buffer.from(decoded.id.data).toString('hex')
      : String(decoded.id);

    if (mongoose.connection.readyState !== 1 || userId === '65c9155c4c8942d28d14828a' || decoded.isDemo) {
      socket.user = {
        _id: userId,
        username: decoded.username || 'alex_linear',
        displayName: decoded.displayName || 'Alex Rivers',
        avatar: { url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80' },
        status: 'online',
      };
      return next();
    }

    const user = await User.findById(userId).select('_id username displayName avatar status');
    if (!user) return next(new Error('User not found'));

    socket.user = user;
    next();
  } catch (err) {
    next(new Error('Invalid or expired token'));
  }
};
