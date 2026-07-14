import mongoose from 'mongoose';

const bookmarkSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    video: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Video',
      required: true,
    },
    name: {
      type: String,
      default: '',
    },
    timestamp: {
      type: Number,
      required: [true, 'Please provide the timestamp in seconds'],
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for fast lookup when loading a video's bookmark list for a specific user
bookmarkSchema.index({ user: 1, video: 1 });

const Bookmark = mongoose.model('Bookmark', bookmarkSchema);
export default Bookmark;
