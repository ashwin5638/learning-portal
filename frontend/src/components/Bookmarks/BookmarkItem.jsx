import React, { useState } from 'react';
import axiosClient from '../../api/axiosClient';
import { Play, Edit2, Trash2, Check, X } from 'lucide-react';

const BookmarkItem = ({ bookmark, onSeek, onDeleteSuccess, onUpdateSuccess }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(bookmark.name);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const formatTime = (time) => {
    if (isNaN(time)) return '00:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSubmitting(true);
    try {
      const { data } = await axiosClient.patch(`/bookmarks/${bookmark._id}`, {
        name: name.trim(),
      });
      setIsEditing(false);
      if (onUpdateSuccess) {
        onUpdateSuccess(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this bookmark?')) return;

    try {
      await axiosClient.delete(`/bookmarks/${bookmark._id}`);
      if (onDeleteSuccess) {
        onDeleteSuccess(bookmark._id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div
      onClick={() => !isEditing && onSeek(bookmark.timestamp)}
      className={`group flex items-center justify-between p-3 rounded-lg border bg-slate-900/25 border-slate-800/80 hover:border-blue-500/30 hover:bg-blue-600/5 transition-all select-none ${
        !isEditing ? 'cursor-pointer' : ''
      }`}
    >
      <div className="flex items-center gap-3 flex-grow min-w-0">
        {/* Seek Play Circle */}
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-800/80 flex items-center justify-center text-slate-400 group-hover:bg-blue-600/20 group-hover:text-blue-400 transition-colors">
          <Play className="w-3.5 h-3.5 fill-current" />
        </div>

        {/* Labels info */}
        <div className="flex-grow min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-[10px] font-mono font-bold text-blue-400 bg-blue-950/60 px-1.5 py-0.5 rounded border border-blue-900/30">
              {formatTime(bookmark.timestamp)}
            </span>
          </div>

          {isEditing ? (
            <form onSubmit={handleUpdate} onClick={(e) => e.stopPropagation()} className="flex items-center gap-1.5 mt-1">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isSubmitting}
                className="w-full px-2 py-0.5 bg-slate-950 border border-slate-800 text-white rounded text-xs focus:outline-none focus:border-blue-500"
                maxLength={40}
                autoFocus
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="p-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded cursor-pointer transition-colors"
              >
                <Check className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsEditing(false);
                  setName(bookmark.name);
                }}
                disabled={isSubmitting}
                className="p-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded cursor-pointer transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </form>
          ) : (
            <p className="text-sm font-medium text-slate-200 truncate pr-2" title={bookmark.name}>{bookmark.name}</p>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      {!isEditing && (
        <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsEditing(true);
            }}
            className="p-1.5 bg-slate-850 hover:bg-slate-700 text-slate-350 hover:text-white rounded transition-colors cursor-pointer"
            title="Rename Bookmark"
          >
            <Edit2 className="w-3 h-3" />
          </button>
          <button
            onClick={handleDelete}
            className="p-1.5 bg-red-950/30 border border-red-900/30 hover:bg-red-650 text-red-400 hover:text-white rounded transition-colors cursor-pointer"
            title="Delete Bookmark"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
};

export default BookmarkItem;
