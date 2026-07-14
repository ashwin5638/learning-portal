import React, { useState, useEffect, useRef } from 'react';
import ScreenshotGuard from './ScreenshotGuard';
import { Play, Pause, Volume2, VolumeX, Maximize, RotateCcw, ShieldCheck } from 'lucide-react';

const VideoPlayer = ({ videoUrl, videoId, bookmarks = [], videoRef }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const containerRef = useRef(null);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(err => console.log('Playback error:', err));
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const seekTo = (timestamp) => {
    if (videoRef.current) {
      videoRef.current.currentTime = timestamp;
      setCurrentTime(timestamp);
      if (!isPlaying) {
        videoRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const handleProgressChange = (e) => {
    const newTime = parseFloat(e.target.value);
    seekTo(newTime);
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
    if (videoRef.current) {
      videoRef.current.volume = newVolume;
      videoRef.current.muted = newVolume === 0;
    }
  };

  const toggleMute = () => {
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    if (videoRef.current) {
      videoRef.current.muted = nextMute;
      videoRef.current.volume = nextMute ? 0 : volume;
    }
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch((err) => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  };

  const formatTime = (time) => {
    if (isNaN(time)) return '00:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    return () => {
      if (videoRef.current) {
        videoRef.current.pause();
      }
    };
  }, [videoRef]);

  return (
    <div
      ref={containerRef}
      className="relative w-full aspect-video bg-black rounded-xl overflow-hidden shadow-2xl border border-slate-800 select-none group"
      onContextMenu={(e) => e.preventDefault()}
    >
      <video
        ref={videoRef}
        src={videoUrl}
        className="w-full h-full object-contain cursor-pointer"
        onClick={togglePlay}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        playsInline
      />

      {/* Screenshot deterrence system */}
      <ScreenshotGuard
        videoRef={videoRef}
        isPlaying={isPlaying}
        setIsPlaying={setIsPlaying}
      />

      {/* Security alert indicator */}
      <div className="absolute top-4 left-4 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur border border-white/10 text-emerald-400 text-[10px] font-medium tracking-wide pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
        SECURED LINK ACTIVE
      </div>

      {/* Media Controls Dashboard */}
      <div className="absolute bottom-0 left-0 right-0 z-20 p-4 bg-gradient-to-t from-slate-950/95 via-slate-950/70 to-transparent flex flex-col gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        
        {/* Seekbar and Timeline Bookmarks */}
        <div className="relative w-full flex items-center h-4">
          <input
            type="range"
            min={0}
            max={duration || 100}
            step={0.1}
            value={currentTime}
            onChange={handleProgressChange}
            className="w-full h-1 bg-slate-700/60 rounded-lg appearance-none cursor-pointer accent-blue-500 hover:h-1.5 transition-all outline-none"
            style={{
              background: `linear-gradient(to right, rgb(59, 130, 246) ${(currentTime / (duration || 1)) * 100}%, rgba(51, 65, 85, 0.6) ${(currentTime / (duration || 1)) * 100}%)`
            }}
          />

          {/* Bookmarks Overlaid on Seekbar */}
          {bookmarks.map((bookmark) => {
            const leftPercent = duration ? (bookmark.timestamp / duration) * 100 : 0;
            return (
              <div
                key={bookmark._id}
                className="absolute w-2.5 h-2.5 bg-blue-400 hover:bg-yellow-400 rounded-full border border-slate-950 cursor-pointer -translate-y-1/2 -translate-x-1/2 top-1/2 transition-all group/marker"
                style={{ left: `${leftPercent}%` }}
                onClick={(e) => {
                  e.stopPropagation();
                  seekTo(bookmark.timestamp);
                }}
              >
                <div className="hidden group-hover/marker:block absolute bottom-6 left-1/2 -translate-x-1/2 bg-slate-950/95 backdrop-blur text-white text-[10px] py-1 px-2 rounded border border-white/10 shadow-lg whitespace-nowrap z-50 pointer-events-none">
                  <span className="font-semibold text-blue-400">{formatTime(bookmark.timestamp)}</span> — {bookmark.name}
                </div>
              </div>
            );
          })}
        </div>

        {/* Audio/Video controls buttons */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={togglePlay}
              className="text-white hover:text-blue-400 transition-colors p-1 rounded hover:bg-white/15 cursor-pointer"
            >
              {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
            </button>

            <button
              onClick={() => seekTo(0)}
              className="text-white hover:text-blue-400 transition-colors p-1 rounded hover:bg-white/15 cursor-pointer"
              title="Restart Video"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <span className="text-xs text-slate-300 font-mono">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <button
                onClick={toggleMute}
                className="text-white hover:text-blue-400 transition-colors p-1 rounded hover:bg-white/15 cursor-pointer"
              >
                {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-16 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>

            <button
              onClick={toggleFullscreen}
              className="text-white hover:text-blue-400 transition-colors p-1 rounded hover:bg-white/15 cursor-pointer"
              title="Fullscreen"
            >
              <Maximize className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;
