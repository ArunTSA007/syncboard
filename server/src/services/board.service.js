import Board from '../models/board.model.js';
import Column from '../models/column.model.js';
import Card from '../models/card.model.js';
import User from '../models/user.model.js';

export const getUserBoards = async (userId) => {
  return Board.find({
    $or: [{ owner: userId }, { members: userId }],
  })
    .populate('owner', 'name email')
    .populate('members', 'name email')
    .sort({ createdAt: -1 });
};

export const createBoard = async ({ title, description, background, userId }) => {
  return Board.create({
    title,
    description,
    background,
    owner: userId,
    members: [userId],
  });
};

export const getBoardById = async (boardId, userId) => {
  const board = await Board.findOne({
    _id: boardId,
    $or: [{ owner: userId }, { members: userId }],
  })
    .populate('owner', 'name email')
    .populate('members', 'name email');

  if (!board) {
    const error = new Error('Board not found or access denied');
    error.status = 404;
    throw error;
  }

  const columns = await Column.find({ boardId }).sort({ order: 1 });
  const cards = await Card.find({ boardId })
    .populate('createdBy', 'name email')
    .sort({ order: 1 });

  return { board, columns, cards };
};

export const updateBoard = async (boardId, userId, updates) => {
  const board = await Board.findOne({ _id: boardId, owner: userId });
  if (!board) {
    const error = new Error('Board not found or not authorized');
    error.status = 404;
    throw error;
  }

  // Don't allow overwriting members/owner via generic update
  delete updates.members;
  delete updates.owner;

  Object.assign(board, updates);
  return board.save();
};

export const deleteBoard = async (boardId, userId) => {
  const board = await Board.findOne({ _id: boardId, owner: userId });
  if (!board) {
    const error = new Error('Board not found or not authorized');
    error.status = 404;
    throw error;
  }

  await Column.deleteMany({ boardId });
  await Card.deleteMany({ boardId });
  await board.deleteOne();
};

// ── Member management ─────────────────────────────────────────────────────────

export const inviteMember = async (boardId, ownerId, email) => {
  const board = await Board.findOne({ _id: boardId, owner: ownerId });
  if (!board) {
    const error = new Error('Board not found or you are not the owner');
    error.status = 403;
    throw error;
  }

  const userToInvite = await User.findOne({ email: email.toLowerCase().trim() });
  if (!userToInvite) {
    const error = new Error('No user found with that email address');
    error.status = 404;
    throw error;
  }

  const alreadyMember = board.members.some(
    (m) => m.toString() === userToInvite._id.toString()
  );
  if (alreadyMember) {
    const error = new Error('User is already a member of this board');
    error.status = 409;
    throw error;
  }

  board.members.push(userToInvite._id);
  await board.save();

  return Board.findById(boardId)
    .populate('owner', 'name email')
    .populate('members', 'name email');
};

export const removeMember = async (boardId, ownerId, memberId) => {
  const board = await Board.findOne({ _id: boardId, owner: ownerId });
  if (!board) {
    const error = new Error('Board not found or you are not the owner');
    error.status = 403;
    throw error;
  }

  if (ownerId.toString() === memberId.toString()) {
    const error = new Error('Owner cannot be removed from the board');
    error.status = 400;
    throw error;
  }

  board.members = board.members.filter((m) => m.toString() !== memberId.toString());
  await board.save();

  return Board.findById(boardId)
    .populate('owner', 'name email')
    .populate('members', 'name email');
};
