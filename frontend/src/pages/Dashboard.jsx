import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import Navbar from '../components/Layout/Navbar';
import { Video, Clock, ChevronRight, Loader2, BookOpen } from 'lucide-react';

const Dashboard = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        setLoading(true);
        const { data } = await axiosClient.get('/videos');
        setVideos(data);
      } catch (err) {
        console.error(err);
        setError('Failed to fetch videos from server.');
      } finally {
        setLoading(false);
      }
    };

    fetchVideos();
  }, []);

  const formatDuration = (seconds) => {
    if (!seconds) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-105 text-slate-100 flex flex-col select-none">
      <Navbar />

      <main className="flex-grow max-w-7xl w-full mx-auto px-6 py-8">
        
        {/* Welcome Section */}
        <div className="mb-10">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2.5">
            <BookOpen className="w-7 h-7 text-blue-500" />
            Class Dashboard
          </h1>
          <p className="text-slate-400 text-sm mt-1 max-w-xl">
            Choose a lecture module to begin streaming. Secure screenshot deterrents will be active inside the media view.
          </p>
        </div>

        {/* Grid Catalog */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 gap-3">
            <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
            <span className="text-sm text-slate-500 font-medium">Loading catalog content...</span>
          </div>
        ) : error ? (
          <div className="text-center py-20 text-sm text-red-400 bg-red-950/10 border border-red-900/20 rounded-2xl max-w-lg mx-auto">
            {error}
          </div>
        ) : videos.length === 0 ? (
          <div className="text-center py-32 rounded-2xl bg-slate-900/10 border border-slate-800 max-w-lg mx-auto p-8">
            <Video className="w-12 h-12 text-slate-700 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-white mb-2">No videos seeded</h3>
            <p className="text-sm text-slate-500 leading-relaxed">
              Connect to your Mongo database and run seeds to populate streaming content.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {videos.map((video) => (
              <div
                key={video._id}
                className="group flex flex-col bg-slate-900/20 border border-slate-850 hover:border-blue-500/20 rounded-2xl overflow-hidden shadow-lg hover:shadow-blue-500/5 transition-all duration-300"
              >
                {/* Thumbnail Frame */}
                <div className="relative aspect-video bg-slate-950 overflow-hidden">
                  {video.thumbnail ? (
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-tr from-slate-950 to-slate-900">
                      <Video className="w-10 h-10 text-slate-800" />
                    </div>
                  )}
                  {/* Duration Label */}
                  {video.duration > 0 && (
                    <span className="absolute bottom-3 right-3 px-2 py-0.5 rounded bg-slate-950/80 border border-white/5 text-[10px] font-bold font-mono tracking-wider text-slate-200">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {formatDuration(video.duration)}
                      </span>
                    </span>
                  )}
                </div>

                {/* Details info */}
                <div className="p-5 flex-grow flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <h3 className="text-base font-bold text-slate-100 group-hover:text-blue-400 transition-colors line-clamp-1" title={video.title}>
                      {video.title}
                    </h3>
                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                      {video.description}
                    </p>
                  </div>

                  <Link
                    to={`/videos/${video._id}`}
                    className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 bg-slate-900 group-hover:bg-blue-600 border border-slate-800 group-hover:border-blue-500 text-xs font-semibold rounded-xl text-slate-200 group-hover:text-white transition-all shadow cursor-pointer"
                  >
                    Open Lecture
                    <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
