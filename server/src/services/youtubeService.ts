import axios from "axios";
import { YOUTUBE_API_KEY } from "../config";

export interface YouTubeVideo {
  id: string;
  title: string;
  thumbnail: string;
  url: string;
  duration?: string; // ISO 8601 duration
}

/**
 * Search YouTube videos for a given query with Hindi audio and return duration
 */
export const searchYouTubeVideos = async (
  query: string,
  maxResults: number = 9
): Promise<YouTubeVideo[]> => {
  if (!YOUTUBE_API_KEY) throw new Error("YouTube API key is missing");

  try {
    // Step 1: search for video IDs
    const searchRes = await axios.get("https://www.googleapis.com/youtube/v3/search", {
      params: {
        key: YOUTUBE_API_KEY,
        q: `${query} hindi`, 
        part: "snippet",
        maxResults,
        type: "video",
        relevanceLanguage: "hi",
        regionCode: "IN",
      },
    });

    const videoIds = searchRes.data.items.map((item: any) => item.id.videoId).join(",");
    if (!videoIds) return [];

    // Step 2: get video details including duration
    const detailsRes = await axios.get("https://www.googleapis.com/youtube/v3/videos", {
      params: {
        key: YOUTUBE_API_KEY,
        id: videoIds,
        part: "contentDetails,snippet",
      },
    });

    return detailsRes.data.items.map((item: any) => ({
      id: item.id,
      title: item.snippet.title,
      thumbnail: item.snippet.thumbnails.high.url,
      url: `https://www.youtube.com/watch?v=${item.id}`,
      duration: item.contentDetails?.duration,
    }));
  } catch (err) {
    console.error("YouTube API error:", err);
    return [];
  }
};