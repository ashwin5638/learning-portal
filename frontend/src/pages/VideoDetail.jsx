import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Layout/Navbar';
import VideoPlayer from '../components/VideoPlayer/VideoPlayer';
import BookmarkList from '../components/Bookmarks/BookmarkList';
import { ChevronLeft, ShieldCheck, HelpCircle, Loader2, EyeOff, Info } from 'lucide-react';

const VideoDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const videoRef = useRef(null);

  const [video, setVideo] = useState(null);
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchVideoDetails = async () => {
      try {
        setLoading(true);
        const { data } = await axiosClient.get(`/videos/${id}`);
        setVideo(data);
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || 'Failed to retrieve lecture details.');
      } finally {
        setLoading(false);
      }
    };

    fetchVideoDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
        <Navbar />
        <div className="flex-grow flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
          <span className="text-sm text-slate-500">Establishing secure media tunnel...</span>
        </div>
      </div>
    );
  }

  if (error || !video) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
        <Navbar />
        <div className="flex-grow max-w-md w-full mx-auto flex flex-col items-center justify-center p-6 text-center">
          <div className="p-4 bg-red-950/20 border border-red-900/30 rounded-2xl mb-4 text-red-400">
            <EyeOff className="w-12 h-12 mx-auto" />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">Access Restrict</h3>
          <p className="text-slate-400 text-sm mb-6">{error || 'Video file could not be verified.'}</p>
          <Link to="/" className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl text-sm transition-all shadow-md cursor-pointer">
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  // Construct secure token stream URL
  const secureStreamUrl = `/api/videos/${video._id}/stream?token=${user.token}`;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col select-none">
      <Navbar />

      <main className="flex-grow max-w-7xl w-full mx-auto px-6 py-6 flex flex-col gap-6">
        
        {/* Navigation Breadcrumb */}
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-slate-400 hover:text-white text-xs font-semibold transition-colors bg-slate-900/40 border border-slate-800 px-3 py-2 rounded-lg cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            Dashboard
          </Link>
        </div>

        {/* Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Video Player Column */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <VideoPlayer
              videoUrl={secureStreamUrl}
              videoId={video._id}
              bookmarks={bookmarks}
              videoRef={videoRef}
            />

            {/* Video Meta Info */}
            <div className="p-6 bg-slate-900/20 border border-slate-850 rounded-2xl space-y-3">
              <h1 className="text-xl sm:text-2xl font-bold text-white leading-tight">
                {video.title}
              </h1>
              <p className="text-xs text-slate-400 leading-relaxed font-medium">
                {video.description}
              </p>
            </div>
          </div>

          {/* Bookmarks Panel Column */}
          <div className="lg:col-span-1 p-6 bg-slate-900/20 border border-slate-850 rounded-2xl">
            <BookmarkList
              videoId={video._id}
              videoRef={videoRef}
              bookmarks={bookmarks}
              setBookmarks={setBookmarks}
            />
          </div>
        </div>

        {/* Security Policy Information details */}
        <div className="mt-4 p-6 bg-slate-900/10 border border-dashed border-slate-800 rounded-2xl">
          <h2 className="text-sm font-bold text-white flex items-center gap-2 mb-4">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Active Security Protocols & Screenshot Deterrence Trade-offs
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-400 leading-relaxed">
            
            {/* Active Mitigations */}
            <div className="space-y-3">
              <h3 className="font-semibold text-slate-205 text-slate-200 flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-blue-400" />
                Browser-Level Countermeasures
              </h3>
              <ul className="list-disc pl-5 space-y-2 text-slate-400">
                <li>
                  <strong className="text-slate-300">Context & Key Blocks</strong>: Blocks mouse right-clicks and common shortcut sequences (`F12`, `Ctrl+Shift+I/J/C` inspector, `Ctrl+P` print, `Ctrl+S` save, `Ctrl+U` view-source).
                </li>
                <li>
                  <strong className="text-slate-300">Focus-Loss Blurring</strong>: Listens for visibility and blur events. Minimizing the browser or clicking to external screens immediately blanks the layout and halts playback.
                </li>
                <li>
                  <strong className="text-slate-300">Inspecting Debugger Trap</strong>: Runs a low-level looping debugger breakpoint. Active inspectors trigger pauses in execution, indicating DevTools presence and disabling play state.
                </li>
                <li>
                  <strong className="text-slate-300">Static Watermarking</strong>: Floats a traceable overlay containing user names and emails, ensuring leaks carry metadata indicating the source account.
                </li>
              </ul>
            </div>

            {/* Known Limitations */}
            <div className="space-y-3">
              <h3 className="font-semibold text-slate-205 text-slate-200 flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
                Deterrence Limitations & DRM Boundaries
              </h3>
              <ul className="list-disc pl-5 space-y-2 text-slate-400">
                <li>
                  <strong className="text-slate-300">OS-Level Screen Grabs</strong>: Platform screenshot triggers (e.g. Snipping Tool) bypass browser context events. True restriction requires Electron or OS-native DRM frameworks.
                </li>
                <li>
                  <strong className="text-slate-300">Mobile Screenshot Events</strong>: Standard mobile browser sandboxes do not expose screenshot capture events. Native wrappers using `FLAG_SECURE` are required on mobile devices.
                </li>
                <li>
                  <strong className="text-slate-300">Network Media Scraping</strong>: Although stream URLs require signed session query tokens, advanced scrapers can save media streams. Protecting file contents fully requires DASH/HLS segments and Widevine CDM licenses.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default VideoDetail;
