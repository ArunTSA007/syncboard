import * as columnService from '../services/column.service.js';
import { successResponse, errorResponse } from '../utils/response.js';

export const createColumn = async (req, res) => {
  try {
    const column = await columnService.createColumn({ ...req.body, userId: req.user._id });
    return successResponse(res, 201, { column }, 'Column created');
  } catch (error) {
    return errorResponse(res, error.status || 500, error.message);
  }
};

export const updateColumn = async (req, res) => {
  try {
    const column = await columnService.updateColumn(req.params.id, req.user._id, req.body);
    return successResponse(res, 200, { column }, 'Column updated');
  } catch (error) {
    return errorResponse(res, error.status || 500, error.message);
  }
};

export const deleteColumn = async (req, res) => {
  try {
    const result = await columnService.deleteColumn(req.params.id, req.user._id);
    return successResponse(res, 200, result, 'Column deleted');
  } catch (error) {
    return errorResponse(res, error.status || 500, error.message);
  }
};
