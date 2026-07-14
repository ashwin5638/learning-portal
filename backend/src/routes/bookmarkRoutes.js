import express from 'express';
import {
  getBookmarksByVideo,
  createBookmark,
  updateBookmark,
  deleteBookmark,
} from '../controllers/bookmarkController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All bookmark routes require JWT authentication
router.use(protect);

router.route('/')
  .post(createBookmark);

router.route('/:videoId')
  .get(getBookmarksByVideo);

router.route('/:id')
  .patch(updateBookmark)
  .delete(deleteBookmark);

export default router;
