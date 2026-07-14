import mongoose from 'mongoose';

const videoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a video title'],
    },
    description: {
      type: String,
      required: [true, 'Please provide a video description'],
    },
    url: {
      type: String,
      required: [true, 'Please provide a video URL or stream path'],
    },
    duration: {
      type: Number,
      required: [true, 'Please provide video duration in seconds'],
      default: 0,
    },
    thumbnail: {
      type: String,
      default: '',
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Video = mongoose.model('Video', videoSchema);
export default Video;
