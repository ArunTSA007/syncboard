import * as boardService from '../services/board.service.js';
import { successResponse, errorResponse } from '../utils/response.js';

export const getBoards = async (req, res) => {
  try {
    const boards = await boardService.getUserBoards(req.user._id);
    return successResponse(res, 200, { boards });
  } catch (error) {
    return errorResponse(res, error.status || 500, error.message);
  }
};

export const getBoard = async (req, res) => {
  try {
    const data = await boardService.getBoardById(req.params.id, req.user._id);
    return successResponse(res, 200, data);
  } catch (error) {
    return errorResponse(res, error.status || 500, error.message);
  }
};

export const createBoard = async (req, res) => {
  try {
    const board = await boardService.createBoard({ ...req.body, userId: req.user._id });
    return successResponse(res, 201, { board }, 'Board created');
  } catch (error) {
    return errorResponse(res, error.status || 500, error.message);
  }
};

export const updateBoard = async (req, res) => {
  try {
    const board = await boardService.updateBoard(req.params.id, req.user._id, req.body);
    return successResponse(res, 200, { board }, 'Board updated');
  } catch (error) {
    return errorResponse(res, error.status || 500, error.message);
  }
};

export const deleteBoard = async (req, res) => {
  try {
    await boardService.deleteBoard(req.params.id, req.user._id);
    return successResponse(res, 200, null, 'Board deleted');
  } catch (error) {
    return errorResponse(res, error.status || 500, error.message);
  }
};

export const inviteMember = async (req, res) => {
  try {
    const board = await boardService.inviteMember(
      req.params.id,
      req.user._id,
      req.body.email
    );
    return successResponse(res, 200, { board }, 'Member invited successfully');
  } catch (error) {
    return errorResponse(res, error.status || 500, error.message);
  }
};

export const removeMember = async (req, res) => {
  try {
    const board = await boardService.removeMember(
      req.params.id,
      req.user._id,
      req.params.memberId
    );
    return successResponse(res, 200, { board }, 'Member removed');
  } catch (error) {
    return errorResponse(res, error.status || 500, error.message);
  }
};
