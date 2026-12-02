import { Router } from 'express';
import GameSession from '../models/GameSession.js';
import { requireAuth } from '../middleware/auth.js';
const router = Router();
router.use(requireAuth);
router.get('/', async (req, res) => {
  const items = await GameSession.find({ user: req.user.id }).sort({ updatedAt: -1 }).limit(50).select('-__v');
  res.json(items);
});
router.post('/', async (req, res) => {
  const { title, state, notes } = req.body;
  if (!state || typeof state !== 'object') return res.status(400).json({ message: 'A game state is required.' });
  const item = await GameSession.create({ user: req.user.id, game: '304', title: title || '304 session', state, notes: notes || '' });
  res.status(201).json(item);
});
router.get('/:id', async (req, res) => {
  const item = await GameSession.findOne({ _id: req.params.id, user: req.user.id });
  if (!item) return res.status(404).json({ message: 'Session not found.' });
  res.json(item);
});
router.delete('/:id', async (req, res) => {
  const item = await GameSession.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!item) return res.status(404).json({ message: 'Session not found.' });
  res.json({ ok: true });
});
export default router;
