import Bookmark from '../models/Bookmark.js';
import Video from '../models/Video.js';

// @desc    Get bookmarks for a specific video for current user
// @route   GET /api/bookmarks/:videoId
// @access  Private
export const getBookmarksByVideo = async (req, res, next) => {
  try {
    const bookmarks = await Bookmark.find({
      user: req.user._id,
      video: req.params.videoId,
    }).sort({ timestamp: 1 }); // Sort chronologically
    res.json(bookmarks);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new bookmark
// @route   POST /api/bookmarks
// @access  Private
export const createBookmark = async (req, res, next) => {
  try {
    const { videoId, timestamp, name } = req.body;

    if (!videoId || timestamp === undefined) {
      res.status(400);
      throw new Error('Please provide videoId and timestamp');
    }

    // Verify video exists
    const video = await Video.findById(videoId);
    if (!video) {
      res.status(404);
      throw new Error('Video not found');
    }

    const bookmark = new Bookmark({
      user: req.user._id,
      video: videoId,
      name: name || `Bookmark at ${Math.floor(timestamp)}s`,
      timestamp,
    });

    const createdBookmark = await bookmark.save();
    res.status(201).json(createdBookmark);
  } catch (error) {
    next(error);
  }
};

// @desc    Rename a bookmark
// @route   PATCH /api/bookmarks/:id
// @access  Private
export const updateBookmark = async (req, res, next) => {
  try {
    const { name } = req.body;
    
    if (name === undefined) {
      res.status(400);
      throw new Error('Please provide a name');
    }

    const bookmark = await Bookmark.findById(req.params.id);

    if (!bookmark) {
      res.status(404);
      throw new Error('Bookmark not found');
    }

    // Verify ownership
    if (bookmark.user.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to update this bookmark');
    }

    bookmark.name = name;
    const updatedBookmark = await bookmark.save();
    res.json(updatedBookmark);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a bookmark
// @route   DELETE /api/bookmarks/:id
// @access  Private
export const deleteBookmark = async (req, res, next) => {
  try {
    const bookmark = await Bookmark.findById(req.params.id);

    if (!bookmark) {
      res.status(404);
      throw new Error('Bookmark not found');
    }

    // Verify ownership
    if (bookmark.user.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to delete this bookmark');
    }

    await bookmark.deleteOne();
    res.json({ message: 'Bookmark removed successfully' });
  } catch (error) {
    next(error);
  }
};
