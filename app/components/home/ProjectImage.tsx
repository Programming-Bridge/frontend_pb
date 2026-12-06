"use client";

import { useState } from "react";
import Image, { type ImageLoaderProps } from "next/image";
import { FALLBACK_PROJECT_IMAGE, cloudinaryUrl, isCloudinary, isOptimizableRemote } from "@/lib/projects";

function cloudinaryLoader({ src, width }: ImageLoaderProps) {
  return cloudinaryUrl(src, width);
}

interface ProjectImageProps {
  src: string;
  alt: string;
  sizes: string;
  /** Preload as the page's LCP image (never lazy-loaded). */
  preload?: boolean;
  /** Load immediately without a <head> preload (e.g. first tile below a hero). */
  eager?: boolean;
  className?: string;
}

/**
 * Fills its (relative, sized) parent. Cloudinary images are resized by Cloudinary
 * (f_auto,q_auto,w_<n>); local and allow-listed hosts go through the Next optimizer;
 * anything else is shown as-is. Broken images fall back to a local project shot.
 */
export function ProjectImage({ src, alt, sizes, preload = false, eager = false, className = "" }: ProjectImageProps) {
  const [current, setCurrent] = useState(src || FALLBACK_PROJECT_IMAGE);
  const cloud = isCloudinary(current);
  const local = current.startsWith("/");

  return (
    <Image
      src={current}
      alt={alt}
      fill
      sizes={sizes}
      preload={preload}
      fetchPriority={preload ? "high" : undefined}
      loading={preload ? undefined : eager ? "eager" : "lazy"}
      loader={cloud ? cloudinaryLoader : undefined}
      unoptimized={!cloud && !local && !isOptimizableRemote(current)}
      onError={() => current !== FALLBACK_PROJECT_IMAGE && setCurrent(FALLBACK_PROJECT_IMAGE)}
      className={`object-cover ${className}`}
    />
  );
}

export default ProjectImage;
