import { Response, Router } from 'express';
import { AuthRequest, requireAuth } from '../middleware/auth';
import { DailyResult } from '../models/DailyResult';
import { User } from '../models/User';

const router = Router();

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function utcDay(offsetDays = 0) {
  return new Date(Date.now() + offsetDays * 86400000).toISOString().slice(0, 10);
}

// @route   POST /api/daily
// @desc    Record a Daily Challenge attempt; keeps the best WPM per user per day
// @access  Private
router.post('/', requireAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { date, wpm, accuracy } = req.body ?? {};
    const firebaseUid = req.user?.uid;
    if (!firebaseUid) { res.status(401).json({ error: 'User UID missing' }); return; }

    // Accept today and the neighbouring UTC days so players in every time zone can submit.
    if (typeof date !== 'string' || !DATE_RE.test(date) || ![utcDay(-1), utcDay(0), utcDay(1)].includes(date)) {
      res.status(400).json({ error: 'Daily results can only be saved for the current challenge.' });
      return;
    }
    if (typeof wpm !== 'number' || wpm <= 0 || wpm > 300 || typeof accuracy !== 'number' || accuracy < 0 || accuracy > 100) {
      res.status(400).json({ error: 'Invalid result.' });
      return;
    }

    let user = await User.findOne({ firebaseUid });
    if (!user) {
      user = await User.create({
        firebaseUid,
        email: req.user?.email || `user_${firebaseUid}@example.com`,
        displayName: req.user?.name || `User_${firebaseUid.substring(0, 5)}`,
      });
    }

    const existing = await DailyResult.findOne({ userId: user._id, date });
    if (!existing) {
      await DailyResult.create({ userId: user._id, date, wpm: Math.round(wpm), accuracy: Math.round(accuracy) });
    } else {
      existing.attempts += 1;
      if (Math.round(wpm) > existing.wpm) {
        existing.wpm = Math.round(wpm);
        existing.accuracy = Math.round(accuracy);
      }
      existing.updatedAt = new Date();
      await existing.save();
    }
    res.status(201).json({ success: true });
  } catch (error) {
    console.error('Error saving daily result:', error);
    res.status(500).json({ error: 'Server error saving daily result' });
  }
});

// @route   GET /api/daily/:date
// @desc    Top 25 for a given day
// @access  Public
router.get('/:date', async (req, res: Response): Promise<void> => {
  try {
    const date = String(req.params.date);
    if (!DATE_RE.test(date)) { res.status(400).json({ error: 'Invalid date' }); return; }
    const rows = await DailyResult.aggregate([
      { $match: { date, wpm: { $gt: 0, $lte: 300 } } },
      { $sort: { wpm: -1, accuracy: -1, updatedAt: 1 } },
      { $limit: 25 },
      { $lookup: { from: 'users', localField: 'userId', foreignField: '_id', as: 'user' } },
      { $unwind: '$user' },
      { $project: { _id: 0, displayName: '$user.displayName', wpm: 1, accuracy: 1, attempts: 1 } },
    ]);
    res.status(200).json(rows.map((r: object, i: number) => ({ rank: i + 1, ...r })));
  } catch (error) {
    console.error('Daily leaderboard error:', error);
    res.status(500).json({ error: 'Server error fetching daily leaderboard' });
  }
});

export default router;
