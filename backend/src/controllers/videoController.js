import fs from 'fs';
import path from 'path';
import jwt from 'jsonwebtoken';
import Video from '../models/Video.js';
import User from '../models/User.js';

// @desc    Get all videos
// @route   GET /api/videos
// @access  Private
export const getVideos = async (req, res, next) => {
  try {
    const videos = await Video.find({}).populate('uploadedBy', 'name email');
    res.json(videos);
  } catch (error) {
    next(error);
  }
};

// @desc    Get video by ID
// @route   GET /api/videos/:id
// @access  Private
export const getVideoById = async (req, res, next) => {
  try {
    const video = await Video.findById(req.params.id).populate('uploadedBy', 'name email');
    if (!video) {
      res.status(404);
      throw new Error('Video not found');
    }
    res.json(video);
  } catch (error) {
    next(error);
  }
};

// @desc    Stream video file securely
// @route   GET /api/videos/:id/stream
// @access  Public (Protected via JWT query token)
export const streamVideo = async (req, res, next) => {
  try {
    const { token } = req.query;

    if (!token) {
      return res.status(401).json({ message: 'Authentication token required for streaming' });
    }

    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_key');
    } catch (err) {
      return res.status(401).json({ message: 'Invalid stream token' });
    }

    // Verify user exists
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    const video = await Video.findById(req.params.id);
    if (!video) {
      return res.status(404).json({ message: 'Video not found' });
    }

    // If it's a remote URL, redirect
    if (video.url.startsWith('http://') || video.url.startsWith('https://')) {
      return res.redirect(video.url);
    }

    // Parse local file path relative to backend root
    const filePath = path.resolve(video.url);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'Video file not found on disk' });
    }

    const stat = fs.statSync(filePath);
    const fileSize = stat.size;
    const range = req.headers.range;

    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;

      if (start >= fileSize) {
        res.status(416).send('Requested range not satisfiable\n' + start + ' >= ' + fileSize);
        return;
      }

      const chunksize = (end - start) + 1;
      const file = fs.createReadStream(filePath, { start, end });
      const head = {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunksize,
        'Content-Type': 'video/mp4',
      };

      res.writeHead(206, head);
      file.pipe(res);
    } else {
      const head = {
        'Content-Length': fileSize,
        'Content-Type': 'video/mp4',
      };
      res.writeHead(200, head);
      fs.createReadStream(filePath).pipe(res);
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Upload video metadata & file (For admin)
// @route   POST /api/videos
// @access  Private/Admin
export const createVideo = async (req, res, next) => {
  try {
    const { title, description, url, duration, thumbnail } = req.body;

    if (!title || !description || !url) {
      res.status(400);
      throw new Error('Please provide title, description and url');
    }

    const video = new Video({
      title,
      description,
      url,
      duration: duration || 0,
      thumbnail: thumbnail || '',
      uploadedBy: req.user._id,
    });

    const createdVideo = await video.save();
    res.status(201).json(createdVideo);
  } catch (error) {
    next(error);
  }
};
