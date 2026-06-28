import * as authService from '../services/auth.service.js';
import { successResponse, errorResponse } from '../utils/response.js';

export const register = async (req, res) => {
  try {
    const result = await authService.registerUser(req.body);
    return successResponse(res, 201, result, 'Registration successful');
  } catch (error) {
    return errorResponse(res, error.status || 500, error.message);
  }
};

export const login = async (req, res) => {
  try {
    const result = await authService.loginUser(req.body);
    return successResponse(res, 200, result, 'Login successful');
  } catch (error) {
    return errorResponse(res, error.status || 500, error.message);
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await authService.getMe(req.user._id);
    return successResponse(res, 200, { user }, 'User fetched');
  } catch (error) {
    return errorResponse(res, error.status || 500, error.message);
  }
};
