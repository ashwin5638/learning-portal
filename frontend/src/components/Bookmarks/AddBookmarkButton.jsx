import React, { useState } from 'react';
import axiosClient from '../../api/axiosClient';
import { BookmarkPlus, Check, X } from 'lucide-react';

const AddBookmarkButton = ({ videoId, videoRef, onBookmarkAdded }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const formatTime = (time) => {
    if (isNaN(time)) return '00:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleToggle = () => {
    setIsEditing(!isEditing);
    setName('');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!videoRef.current) return;

    const timestamp = videoRef.current.currentTime;
    setIsSubmitting(true);
    setError('');

    try {
      await axiosClient.post('/bookmarks', {
        videoId,
        timestamp,
        name: name.trim() || `Bookmark at ${formatTime(timestamp)}`,
      });
      setIsEditing(false);
      setName('');
      if (onBookmarkAdded) {
        onBookmarkAdded();
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Error saving bookmark');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full">
      {!isEditing ? (
        <button
          onClick={handleToggle}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg shadow hover:shadow-lg hover:shadow-blue-600/10 transition-all cursor-pointer text-sm"
        >
          <BookmarkPlus className="w-4 h-4" />
          Add Bookmark at {videoRef.current ? formatTime(videoRef.current.currentTime) : '00:00'}
        </button>
      ) : (
        <form onSubmit={handleSubmit} className="p-3 bg-slate-900/40 rounded-lg border border-slate-800 flex flex-col gap-2">
          <div className="text-xs text-slate-400 font-medium flex justify-between">
            <span>Bookmark Time: <strong className="text-blue-400 font-mono">{formatTime(videoRef.current?.currentTime || 0)}</strong></span>
            <span>Label Name</span>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="e.g., Introduction, API Setup..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isSubmitting}
              className="flex-grow px-3 py-1.5 bg-slate-950 border border-slate-800 text-white rounded text-sm focus:outline-none focus:border-blue-500"
              maxLength={40}
              autoFocus
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="p-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded cursor-pointer transition-colors"
              title="Save Bookmark"
            >
              <Check className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleToggle}
              disabled={isSubmitting}
              className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded cursor-pointer transition-colors"
              title="Cancel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          {error && <span className="text-[11px] text-red-400">{error}</span>}
        </form>
      )}
    </div>
  );
};

export default AddBookmarkButton;
