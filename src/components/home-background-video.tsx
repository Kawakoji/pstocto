"use client";

import { useEffect, useRef } from "react";

const videoUrl =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260328_065045_c44942da-53c6-4804-b734-f9e07fc22e08.mp4";
const fallbackPoster = undefined;

export function HomeBackgroundVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let animationFrame = 0;
    let replayTimeout: number | undefined;
    const fadeDuration = 0.5;

    const playVideo = () => {
      void video.play().catch(() => {
        video.style.opacity = "0.35";
      });
    };

    const updateOpacity = () => {
      const duration = video.duration;
      if (duration && Number.isFinite(duration)) {
        const remaining = duration - video.currentTime;
        let opacity = 1;
        if (video.currentTime < fadeDuration) opacity = video.currentTime / fadeDuration;
        else if (remaining < fadeDuration) opacity = Math.max(remaining / fadeDuration, 0);
        video.style.opacity = opacity.toString();
      }
      animationFrame = requestAnimationFrame(updateOpacity);
    };

    const replay = () => {
      cancelAnimationFrame(animationFrame);
      video.style.opacity = "0";
      replayTimeout = window.setTimeout(() => {
        video.currentTime = 0;
        playVideo();
        animationFrame = requestAnimationFrame(updateOpacity);
      }, 100);
    };

    video.style.opacity = "0";
    video.addEventListener("ended", replay);
    playVideo();
    animationFrame = requestAnimationFrame(updateOpacity);

    return () => {
      video.removeEventListener("ended", replay);
      cancelAnimationFrame(animationFrame);
      if (replayTimeout) window.clearTimeout(replayTimeout);
    };
  }, []);

  return (
    <video
      ref={videoRef}
      className="absolute inset-0 h-full w-full object-cover"
      muted
      playsInline
      preload="metadata"
      src={videoUrl}
    />
  );
}
