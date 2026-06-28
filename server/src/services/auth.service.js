import User from '../models/user.model.js';
import { generateToken } from '../utils/jwt.js';

export const registerUser = async ({ name, email, password }) => {
  const existing = await User.findOne({ email });
  if (existing) {
    const error = new Error('Email already in use');
    error.status = 409;
    throw error;
  }

  const user = await User.create({ name, email, password });
  const token = generateToken(user._id);

  return {
    token,
    user: { _id: user._id, name: user.name, email: user.email, createdAt: user.createdAt },
  };
};

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    const error = new Error('Invalid email or password');
    error.status = 401;
    throw error;
  }

  const token = generateToken(user._id);
  return {
    token,
    user: { _id: user._id, name: user.name, email: user.email, createdAt: user.createdAt },
  };
};

export const getMe = async (userId) => {
  return User.findById(userId).select('-password');
};
