import { useState } from "react";
import { LuX } from "react-icons/lu";
import { resolveIPFS } from "@/lib/metadata";

interface ImageViewerProps {
  src: string;
  alt: string;
}

export function ImageViewer({ src, alt }: ImageViewerProps) {
  const [zoomed, setZoomed] = useState(false);
  const imageUrl = resolveIPFS(src);

  return (
    <div className="relative aspect-video rounded-lg bg-surface overflow-hidden">
      <img
        src={imageUrl}
        alt={alt}
        className={`w-full h-full object-cover transition-transform duration-300 ${
          zoomed ? "scale-110" : "cursor-zoom-in group-hover:scale-105"
        }`}
        loading="lazy"
        onClick={() => setZoomed(!zoomed)}
      />
      {zoomed && (
        <button
          onClick={() => setZoomed(false)}
          className="absolute top-4 right-4 bg-black/50 text-white p-2 rounded-full hover:bg-black/700"
          aria-label="Close zoom"
        >
          <LuX size={20} />
        </button>
      )}
    </div>
  );
}
