import express from 'express';
import {
  getVideos,
  getVideoById,
  streamVideo,
  createVideo,
} from '../controllers/videoController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getVideos);
router.post('/', protect, adminOnly, createVideo);
router.get('/:id', protect, getVideoById);
router.get('/:id/stream', streamVideo); // Token is verified inside controller from query string

export default router;
