import Column from '../models/column.model.js';
import Card from '../models/card.model.js';
import Board from '../models/board.model.js';

const checkBoardAccess = async (boardId, userId) => {
  const board = await Board.findOne({
    _id: boardId,
    $or: [{ owner: userId }, { members: userId }],
  });
  if (!board) {
    const error = new Error('Board not found or access denied');
    error.status = 404;
    throw error;
  }
  return board;
};

export const createColumn = async ({ title, boardId, userId }) => {
  await checkBoardAccess(boardId, userId);

  const lastColumn = await Column.findOne({ boardId }).sort({ order: -1 });
  const order = lastColumn ? lastColumn.order + 1 : 0;

  return Column.create({ title, boardId, order });
};

export const updateColumn = async (columnId, userId, updates) => {
  const column = await Column.findById(columnId);
  if (!column) {
    const error = new Error('Column not found');
    error.status = 404;
    throw error;
  }

  await checkBoardAccess(column.boardId, userId);
  Object.assign(column, updates);
  return column.save();
};

export const deleteColumn = async (columnId, userId) => {
  const column = await Column.findById(columnId);
  if (!column) {
    const error = new Error('Column not found');
    error.status = 404;
    throw error;
  }

  await checkBoardAccess(column.boardId, userId);
  await Card.deleteMany({ columnId });
  await column.deleteOne();

  return { boardId: column.boardId };
};
