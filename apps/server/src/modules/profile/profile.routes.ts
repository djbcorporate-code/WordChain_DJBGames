import { updateUsernameSchema } from '@wordchain/shared';
import express from 'express';
import { requireAuth } from '../../middleware/auth.middleware.js';
import { ProfileService } from './profile.service.js';

const router = express.Router();
const isProduction = process.env.NODE_ENV === 'production';

/**
 * GET /api/v1/profile/:username
 * Public scholar profile, career stats, and recent match history.
 */
router.get('/:username', async (req, res) => {
  try {
    const profile = await ProfileService.getPublicProfile(req.params.username);
    res.status(200).json({ success: true, profile });
  } catch (err: any) {
    res.status(404).json({ success: false, message: err.message });
  }
});

/**
 * PATCH /api/v1/profile/avatar
 * Changes the active scholar avatar (requires authentication and account level unlock).
 */
router.patch('/avatar', requireAuth, async (req, res) => {
  try {
    const user = req.user!;
    const { avatarId } = req.body;

    if (!avatarId) {
      return res.status(400).json({ success: false, message: 'avatarId is required.' });
    }

    const result = await ProfileService.updateAvatar(user.userId, avatarId);
    res.status(200).json(result);
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
});

/**
 * PATCH /api/v1/profile/username
 * Changes the authenticated user's username and refreshes their JWT cookie/token.
 */
router.patch('/username', requireAuth, async (req, res) => {
  try {
    const user = req.user!;
    const parsed = updateUsernameSchema.safeParse(req.body);

    if (!parsed.success) {
      const firstErr = parsed.error.issues[0]?.message || 'Invalid username format.';
      return res.status(400).json({
        success: false,
        message: firstErr,
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const result = await ProfileService.updateUsername(user.userId, parsed.data.username);

    res.cookie('token', result.token, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'none' : 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/',
    });

    res.status(200).json({
      success: true,
      message: 'Username updated successfully.',
      username: result.username,
      user: result.user,
      token: result.token,
    });
  } catch (err: any) {
    const status = err.message?.includes('already taken') ? 409 : 400;
    res.status(status).json({ success: false, message: err.message });
  }
});

export default router;
