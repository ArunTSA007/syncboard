import * as cardService from '../services/card.service.js';
import { successResponse, errorResponse } from '../utils/response.js';

export const createCard = async (req, res) => {
  try {
    const card = await cardService.createCard({ ...req.body, userId: req.user._id });
    return successResponse(res, 201, { card }, 'Card created');
  } catch (error) {
    return errorResponse(res, error.status || 500, error.message);
  }
};

export const updateCard = async (req, res) => {
  try {
    const card = await cardService.updateCard(req.params.id, req.user._id, req.body);
    return successResponse(res, 200, { card }, 'Card updated');
  } catch (error) {
    return errorResponse(res, error.status || 500, error.message);
  }
};

export const deleteCard = async (req, res) => {
  try {
    const result = await cardService.deleteCard(req.params.id, req.user._id);
    return successResponse(res, 200, result, 'Card deleted');
  } catch (error) {
    return errorResponse(res, error.status || 500, error.message);
  }
};

export const moveCard = async (req, res) => {
  try {
    const card = await cardService.moveCard({
      cardId: req.params.id,
      targetColumnId: req.body.targetColumnId,
      targetIndex: req.body.targetIndex,   // position index in target column
      userId: req.user._id,
    });
    return successResponse(res, 200, { card }, 'Card moved');
  } catch (error) {
    return errorResponse(res, error.status || 500, error.message);
  }
};
