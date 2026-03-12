import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Play, X, ChevronLeft, ChevronRight } from "lucide-react";
import { useParams } from "react-router-dom";
import api from "../api";

type Video = {
  id: string;
  title: string;
  thumbnail: string;
  url?: string;
  duration?: string; // ISO 8601 duration from backend
};

// Convert ISO 8601 duration to hh:mm:ss
const formatDuration = (iso: string | undefined) => {
  if (!iso) return "";
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return "";
  const [, h, m, s] = match;
  const hours = h ? `${h}:` : "";
  const minutes = m ? m.padStart(2, "0") : "00";
  const seconds = s ? s.padStart(2, "0") : "00";
  return `${hours}${minutes}:${seconds}`;
};

export default function Videos() {
  const { workoutName } = useParams<{ workoutName: string }>();
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);

  const fetchVideos = async () => {
    if (!workoutName) return;
    setLoading(true);
    setError("");
    try {
      const res = await api.get(`/videos/search/${encodeURIComponent(workoutName)}`);
      if (!res.data || res.data.length === 0) {
        setError(`No videos found for "${workoutName}".`);
        setVideos([]);
      } else {
        setVideos(res.data);
      }
    } catch (err) {
      console.error("Failed to fetch videos", err);
      setError("Failed to fetch videos. Make sure API key is set.");
      setVideos([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, [workoutName]);

  const currentVideo = playingIndex !== null ? videos[playingIndex] : null;

  const prevVideo = useCallback(() => {
    if (playingIndex === null) return;
    setPlayingIndex((prev) => (prev! > 0 ? prev! - 1 : videos.length - 1));
  }, [playingIndex, videos.length]);

  const nextVideo = useCallback(() => {
    if (playingIndex === null) return;
    setPlayingIndex((prev) => (prev! < videos.length - 1 ? prev! + 1 : 0));
  }, [playingIndex, videos.length]);

  // Keyboard navigation (ArrowLeft / ArrowRight / Escape)
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (playingIndex === null) return;
      if (e.key === "ArrowLeft") prevVideo();
      if (e.key === "ArrowRight") nextVideo();
      if (e.key === "Escape") setPlayingIndex(null);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [playingIndex, prevVideo, nextVideo]);

  return (
    <div className="min-h-screen p-6 bg-gradient-to-br from-[#1e1e1e] via-[#121212] to-black text-white">
      <div className="max-w-6xl mx-auto">
        <motion.h2
          className="text-4xl md:text-5xl font-extrabold mb-10 text-center bg-clip-text bg-gradient-to-r from-[#00E5FF] to-[#FF6D00] flex items-center justify-center gap-3"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Play size={36} /> Videos for "{workoutName}"
        </motion.h2>

        {/* Loader */}
        {loading && (
          <div className="text-center mt-20 text-gray-400 text-lg">Loading videos...</div>
        )}

        {/* Error message */}
        {!loading && error && (
          <div className="text-center mt-20 text-red-500 text-lg">{error}</div>
        )}

        {/* Video grid */}
        {!loading && !error && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {videos.map((v, idx) => (
              <motion.div
                key={v.id}
                whileHover={{ scale: 1.02 }}
                className="bg-[#212121]/90 backdrop-blur-lg rounded-2xl shadow-xl p-4 border border-[#333] hover:shadow-[0_0_20px_rgba(0,229,255,0.4)] transition-all cursor-pointer relative"
                onClick={() => setPlayingIndex(idx)} // just open modal via state
              >
                <img
                  src={v.thumbnail}
                  alt={v.title}
                  className="rounded-xl mb-3 w-full object-cover h-48"
                />
                <h3 className="font-bold text-xl text-[#00E5FF] mb-2">{v.title}</h3>
                {/* Duration badge */}
                {v.duration && (
                  <div className="absolute bottom-2 right-2 bg-black/60 text-white px-2 py-1 rounded-md text-xs font-bold">
                    {formatDuration(v.duration)}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}

        {/* Video Modal */}
        {currentVideo && (
          <div
            className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4"
            onClick={() => setPlayingIndex(null)} // click outside to close modal
          >
            <div
              className="relative w-full max-w-3xl"
              onClick={(e) => e.stopPropagation()} // prevent closing when clicking inside modal
            >
              <button
                onClick={() => setPlayingIndex(null)}
                className="absolute top-2 right-2 text-white p-2 rounded-full hover:bg-white/20 z-10"
              >
                <X size={28} />
              </button>

              <button
                onClick={prevVideo}
                className="absolute left-2 top-1/2 transform -translate-y-1/2 text-white p-2 rounded-full hover:bg-white/20 z-10"
              >
                <ChevronLeft size={32} />
              </button>

              <button
                onClick={nextVideo}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-white p-2 rounded-full hover:bg-white/20 z-10"
              >
                <ChevronRight size={32} />
              </button>

              <div className="aspect-video w-full">
                <iframe
                  width="100%"
                  height="100%"
                  src={`https://www.youtube.com/embed/${currentVideo.id}?autoplay=1`}
                  title={currentVideo.title}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="rounded-xl"
                ></iframe>
              </div>
              <h3 className="font-bold text-xl text-[#00E5FF] mt-4">{currentVideo.title}</h3>
              {/* Modal duration */}
              {currentVideo.duration && (
                <p className="text-gray-400 text-sm mt-1">
                  Duration: {formatDuration(currentVideo.duration)}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}