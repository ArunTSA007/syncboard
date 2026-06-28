import Card from '../models/card.model.js';
import Column from '../models/column.model.js';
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

export const createCard = async ({ title, description, boardId, columnId, label, userId }) => {
  await checkBoardAccess(boardId, userId);

  const lastCard = await Card.findOne({ columnId }).sort({ order: -1 });
  const order = lastCard ? lastCard.order + 1 : 0;

  const card = await Card.create({
    title,
    description,
    boardId,
    columnId,
    label: label || 'none',
    order,
    createdBy: userId,
  });

  return card.populate('createdBy', 'name email');
};

export const updateCard = async (cardId, userId, updates) => {
  const card = await Card.findById(cardId);
  if (!card) {
    const error = new Error('Card not found');
    error.status = 404;
    throw error;
  }

  await checkBoardAccess(card.boardId, userId);
  // Prevent overwriting columnId/order via a normal update — use moveCard for that
  delete updates.columnId;
  delete updates.order;
  Object.assign(card, updates);
  await card.save();
  return card.populate('createdBy', 'name email');
};

export const deleteCard = async (cardId, userId) => {
  const card = await Card.findById(cardId);
  if (!card) {
    const error = new Error('Card not found');
    error.status = 404;
    throw error;
  }

  await checkBoardAccess(card.boardId, userId);
  const { boardId, columnId } = card;
  await card.deleteOne();
  return { boardId, columnId };
};

export const moveCard = async ({ cardId, targetColumnId, targetIndex, userId }) => {
  const card = await Card.findById(cardId);
  if (!card) {
    const error = new Error('Card not found');
    error.status = 404;
    throw error;
  }

  await checkBoardAccess(card.boardId, userId);

  const targetColumn = await Column.findById(targetColumnId);
  if (!targetColumn) {
    const error = new Error('Target column not found');
    error.status = 404;
    throw error;
  }

  const sourceColumnId = card.columnId.toString();
  const isMovingBetweenColumns = sourceColumnId !== targetColumnId.toString();

  // Get all cards in the target column (excluding the card being moved)
  const targetCards = await Card.find({
    columnId: targetColumnId,
    _id: { $ne: cardId },
  }).sort({ order: 1 });

  // Insert card at the correct position in the target column
  const insertAt = typeof targetIndex === 'number' ? targetIndex : targetCards.length;
  targetCards.splice(insertAt, 0, card);

  // Reassign order values for all cards in target column (0, 1, 2, ...)
  const targetUpdates = targetCards.map((c, i) =>
    Card.findByIdAndUpdate(c._id, { columnId: targetColumnId, order: i })
  );
  await Promise.all(targetUpdates);

  // If moving between columns, reorder the source column too
  if (isMovingBetweenColumns) {
    const sourceCards = await Card.find({
      columnId: sourceColumnId,
      _id: { $ne: cardId },
    }).sort({ order: 1 });

    const sourceUpdates = sourceCards.map((c, i) =>
      Card.findByIdAndUpdate(c._id, { order: i })
    );
    await Promise.all(sourceUpdates);
  }

  // Return the updated card with new columnId and order
  const updatedCard = await Card.findByIdAndUpdate(
    cardId,
    { columnId: targetColumnId, order: insertAt },
    { new: true }
  ).populate('createdBy', 'name email');

  return updatedCard;
};
