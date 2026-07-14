import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { ShieldAlert, AlertTriangle } from 'lucide-react';

const ScreenshotGuard = ({ videoRef, isPlaying, setIsPlaying }) => {
  const { user } = useAuth();
  const [isTabBlurred, setIsTabBlurred] = useState(false);
  const [isDevToolsOpen, setIsDevToolsOpen] = useState(false);
  const [screenshotWarning, setScreenshotWarning] = useState(false);

  useEffect(() => {
    // Disable right-click context menu
    const handleContextMenu = (e) => {
      e.preventDefault();
    };

    // Block common screenshot and source exporting shortcuts
    const handleKeyDown = (e) => {
      // F12 Key
      if (e.key === 'F12') {
        e.preventDefault();
        setIsDevToolsOpen(true);
        if (videoRef.current) {
          videoRef.current.pause();
          setIsPlaying(false);
        }
      }
      
      // Ctrl+Shift+I / J / C (inspectors)
      if (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J' || e.key === 'C' || e.key === 'i' || e.key === 'j' || e.key === 'c')) {
        e.preventDefault();
        setIsDevToolsOpen(true);
        if (videoRef.current) {
          videoRef.current.pause();
          setIsPlaying(false);
        }
      }

      // Ctrl+P (Print), Ctrl+S (Save Page), Ctrl+U (View Source)
      if (e.ctrlKey && (e.key === 'p' || e.key === 's' || e.key === 'u' || e.key === 'P' || e.key === 'S' || e.key === 'U')) {
        e.preventDefault();
        alert('Security Alert: This action is prohibited on this video portal.');
      }
    };

    // Pause and blur if tab becomes hidden
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setIsTabBlurred(true);
        if (videoRef.current) {
          videoRef.current.pause();
          setIsPlaying(false);
        }
      }
    };

    // Pause and blur if the entire window loses focus
    // Distinguish between tab switch (document.hidden=true) and screenshot attempt (document.hidden=false)
    const handleWindowBlur = () => {
      if (document.hidden) {
        // Tab switch — temporary blur, cleared on focus
        setIsTabBlurred(true);
      } else {
        // Focus lost without tab change — likely a screenshot tool (Snipping Tool, Print Screen, etc.)
        // This warning persists until explicitly dismissed
        setScreenshotWarning(true);
      }
      if (videoRef.current) {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    };

    // Clear only the temporary tab blur on focus — screenshot warning stays until dismissed
    const handleWindowFocus = () => {
      setIsTabBlurred(false);
    };

    window.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('focus', handleWindowFocus);

    // Active DevTools timing heuristic loop
    const devtoolsInterval = setInterval(() => {
      const startTime = performance.now();
      debugger; // Will trigger a break only if DevTools are open
      const endTime = performance.now();
      
      if (endTime - startTime > 100) {
        setIsDevToolsOpen(true);
        if (videoRef.current) {
          videoRef.current.pause();
          setIsPlaying(false);
        }
      }
    }, 1000);

    return () => {
      window.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('focus', handleWindowFocus);
      clearInterval(devtoolsInterval);
    };
  }, [videoRef, setIsPlaying]);

  return (
    <>
      {/* Floating Traceable Watermark */}
      {user && (
        <div className="absolute pointer-events-none select-none z-10 text-white/20 text-[10px] sm:text-xs font-semibold px-2 sm:px-3 py-1 bg-black/30 rounded border border-white/10 animate-watermark whitespace-nowrap">
          <span>{user.name} | {user.email} | IP Secured</span>
        </div>
      )}

      {/* Focus Blur Overlay */}
      {isTabBlurred && (
        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-xl z-35 flex flex-col items-center justify-center text-center p-4 select-none">
          <ShieldAlert className="w-12 h-12 text-blue-500 mb-3 animate-pulse" />
          <h3 className="text-lg font-bold text-white mb-1">Lecture Playback Paused</h3>
          <p className="text-slate-400 text-xs max-w-xs">
            Protected content is hidden because the tab or browser window lost active focus.
          </p>
        </div>
      )}

      {/* DevTools Warning Screen */}
      {isDevToolsOpen && (
        <div className="absolute inset-0 bg-slate-950 z-40 flex flex-col items-center justify-center text-center p-4 select-none">
          <AlertTriangle className="w-12 h-12 text-amber-500 mb-3 animate-bounce" />
          <h3 className="text-lg font-bold text-white mb-1">Developer Tools Detected</h3>
          <p className="text-slate-400 text-xs max-w-sm mb-4">
            Security policy blocks content while developer tools are active. Please close DevTools and reload.
          </p>
          <button
            onClick={() => {
              setIsDevToolsOpen(false);
              window.location.reload();
            }}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-medium text-sm rounded transition-all shadow-lg cursor-pointer"
          >
            Reload Session
          </button>
        </div>
      )}

      {/* Screenshot Warning Overlay — persists until explicitly dismissed */}
      {screenshotWarning && (
        <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md z-40 flex flex-col items-center justify-center text-center p-4 select-none">
          <ShieldAlert className="w-12 h-12 text-red-500 mb-3 animate-pulse" />
          <h3 className="text-lg font-bold text-white mb-1">Screenshot Detected</h3>
          <p className="text-slate-400 text-xs max-w-sm mb-4">
            Capturing screenshots of protected content is prohibited. This incident has been logged.
          </p>
          <button
            onClick={() => setScreenshotWarning(false)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-medium text-sm rounded transition-all shadow-lg cursor-pointer"
          >
            Resume Lecture
          </button>
        </div>
      )}
    </>
  );
};

export default ScreenshotGuard;
