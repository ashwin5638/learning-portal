import React, { useState, useEffect, useCallback } from 'react';
import axiosClient from '../../api/axiosClient';
import BookmarkItem from './BookmarkItem';
import AddBookmarkButton from './AddBookmarkButton';
import { Bookmark, Loader2 } from 'lucide-react';

const BookmarkList = ({ videoId, videoRef, bookmarks = [], setBookmarks }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchBookmarks = useCallback(async () => {
    if (!videoId) return;
    setLoading(true);
    setError('');
    try {
      const { data } = await axiosClient.get(`/bookmarks/${videoId}`);
      setBookmarks(data);
    } catch (err) {
      console.error(err);
      setError('Failed to load bookmarks.');
    } finally {
      setLoading(false);
    }
  }, [videoId, setBookmarks]);

  useEffect(() => {
    fetchBookmarks();
  }, [fetchBookmarks]);

  const handleSeek = (timestamp) => {
    if (videoRef.current) {
      videoRef.current.currentTime = timestamp;
      videoRef.current.play().catch((err) => console.log('Playback error after seek:', err));
    }
  };

  const handleDeleteSuccess = (bookmarkId) => {
    setBookmarks((prev) => prev.filter((b) => b._id !== bookmarkId));
  };

  const handleUpdateSuccess = (updatedBookmark) => {
    setBookmarks((prev) =>
      prev.map((b) => (b._id === updatedBookmark._id ? updatedBookmark : b))
    );
  };

  const handleBookmarkAdded = () => {
    fetchBookmarks();
  };

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Bookmark className="w-4 h-4 text-blue-500" />
          Bookmarks Panel
        </h3>
        <span className="text-xs text-slate-405 text-slate-400 font-mono">
          {bookmarks.length} saved
        </span>
      </div>

      {/* Save marker tool */}
      <AddBookmarkButton
        videoId={videoId}
        videoRef={videoRef}
        onBookmarkAdded={handleBookmarkAdded}
      />

      <hr className="border-slate-800" />

      {/* Bookmarks container */}
      <div className="flex-grow overflow-y-auto space-y-2 pr-1 max-h-[350px] sm:max-h-[500px]">
        {loading ? (
          <div className="flex items-center justify-center py-10">
            <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
          </div>
        ) : error ? (
          <div className="text-center py-8 text-xs text-red-400">{error}</div>
        ) : bookmarks.length === 0 ? (
          <div className="text-center py-12 px-4 rounded-lg bg-slate-900/10 border border-dashed border-slate-800">
            <p className="text-sm text-slate-500 font-medium">No bookmarks saved yet.</p>
            <p className="text-xs text-slate-600 mt-1.5">
              Navigate to any moment and snap a bookmark above.
            </p>
          </div>
        ) : (
          bookmarks.map((bookmark) => (
            <BookmarkItem
              key={bookmark._id}
              bookmark={bookmark}
              onSeek={handleSeek}
              onDeleteSuccess={handleDeleteSuccess}
              onUpdateSuccess={handleUpdateSuccess}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default BookmarkList;
