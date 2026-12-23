"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Grid, X, ChevronLeft, ChevronRight } from "lucide-react";

interface PhotoMosaicProps {
  images: { id: string; url: string; caption?: string | null; category: string }[];
  schoolName: string;
}

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1600&q=80";

export function PhotoMosaic({ images, schoolName }: PhotoMosaicProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [brokenUrls, setBrokenUrls] = useState<Record<string, boolean>>({});

  const galleryList =
    images.length > 0
      ? images
      : [
          {
            id: "fallback-0",
            url: FALLBACK_IMAGE,
            caption: `${schoolName} Main Campus View`,
            category: "CAMPUS",
          },
        ];

  const getSafeUrl = (id: string, url: string) =>
    brokenUrls[id] ? FALLBACK_IMAGE : url || FALLBACK_IMAGE;

  const markBroken = (id: string) => {
    setBrokenUrls((prev) => ({ ...prev, [id]: true }));
  };

  const openLightbox = (index: number) => {
    setActiveImageIndex(index);
    setModalOpen(true);
  };

  const nextImage = useCallback(() => {
    setActiveImageIndex((prev) => (prev + 1) % galleryList.length);
  }, [galleryList.length]);

  const prevImage = useCallback(() => {
    setActiveImageIndex((prev) => (prev - 1 + galleryList.length) % galleryList.length);
  }, [galleryList.length]);

  useEffect(() => {
    if (!modalOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalOpen(false);
      if (e.key === "ArrowRight") nextImage();
      if (e.key === "ArrowLeft") prevImage();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [modalOpen, nextImage, prevImage]);

  const count = galleryList.length;
  const mainImage = galleryList[0];
  const sideImages = galleryList.slice(1, 5);

  return (
    <div className="relative">
      {/* Adaptive Editorial Gallery Grid */}
      {count === 1 ? (
        <div
          onClick={() => openLightbox(0)}
          className="relative rounded-2xl md:rounded-3xl overflow-hidden aspect-[16/9] md:aspect-[21/9] bg-ivory-200 cursor-pointer group"
        >
          <Image
            src={getSafeUrl(mainImage.id, mainImage.url)}
            alt={mainImage.caption || `${schoolName} Main View`}
            fill
            priority
            sizes="100vw"
            onError={() => markBroken(mainImage.id)}
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/35 via-transparent to-transparent" />
        </div>
      ) : count < 5 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-2.5 rounded-2xl md:rounded-3xl overflow-hidden aspect-[16/10] md:aspect-[21/9] bg-ivory-200">
          <div
            onClick={() => openLightbox(0)}
            className="md:col-span-2 relative h-full w-full cursor-pointer overflow-hidden group"
          >
            <Image
              src={getSafeUrl(mainImage.id, mainImage.url)}
              alt={mainImage.caption || `${schoolName} Main View`}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 66vw"
              onError={() => markBroken(mainImage.id)}
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-charcoal-950/10 group-hover:bg-transparent transition-colors" />
          </div>
          <div className="hidden md:grid grid-rows-2 gap-2.5 h-full">
            {sideImages.slice(0, 2).map((img, idx) => (
              <div
                key={img.id}
                onClick={() => openLightbox(idx + 1)}
                className="relative h-full w-full cursor-pointer overflow-hidden group"
              >
                <Image
                  src={getSafeUrl(img.id, img.url)}
                  alt={img.caption || `${schoolName} Detail ${idx + 1}`}
                  fill
                  sizes="33vw"
                  onError={() => markBroken(img.id)}
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-charcoal-950/10 group-hover:bg-transparent transition-colors" />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-2 md:gap-2.5 rounded-2xl md:rounded-3xl overflow-hidden aspect-[16/10] md:aspect-[21/9] bg-ivory-200">
          <div
            onClick={() => openLightbox(0)}
            className="md:col-span-2 relative h-full w-full cursor-pointer overflow-hidden group"
          >
            <Image
              src={getSafeUrl(mainImage.id, mainImage.url)}
              alt={mainImage.caption || `${schoolName} Main View`}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 50vw"
              onError={() => markBroken(mainImage.id)}
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-charcoal-950/10 group-hover:bg-transparent transition-colors" />
          </div>

          <div className="hidden md:grid md:col-span-2 grid-cols-2 gap-2 md:gap-2.5 h-full">
            {sideImages.map((img, idx) => (
              <div
                key={img.id}
                onClick={() => openLightbox(idx + 1)}
                className="relative h-full w-full cursor-pointer overflow-hidden group"
              >
                <Image
                  src={getSafeUrl(img.id, img.url)}
                  alt={img.caption || `${schoolName} Detail ${idx + 1}`}
                  fill
                  sizes="25vw"
                  onError={() => markBroken(img.id)}
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-charcoal-950/10 group-hover:bg-transparent transition-colors" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* "View All Photos" Button */}
      <button
        onClick={() => openLightbox(0)}
        className="absolute bottom-4 right-4 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-ivory-50/95 hover:bg-ivory-50 text-charcoal-900 text-xs font-semibold backdrop-blur-md shadow-card hover:scale-105 transition-all border border-ivory-300"
      >
        <Grid className="w-4 h-4 text-forest-800" />
        <span>
          {count === 1 ? "Inspect campus view" : `View all ${count} photos`}
        </span>
      </button>

      {/* Animated Lightbox Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-charcoal-950/95 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6"
          >
            <div className="flex items-center justify-between text-ivory-100 max-w-6xl mx-auto w-full">
              <div>
                <h4 className="font-serif text-base sm:text-lg font-bold">{schoolName}</h4>
                <p className="text-xs text-ivory-400">
                  Photo {activeImageIndex + 1} of {galleryList.length} • {galleryList[activeImageIndex].category}
                </p>
              </div>
              <button
                aria-label="Close gallery"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-full hover:bg-white/10 text-ivory-200 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="relative flex-1 flex items-center justify-center my-4 max-w-5xl mx-auto w-full">
              <div className="relative w-full h-[65vh] rounded-2xl overflow-hidden">
                <Image
                  src={getSafeUrl(
                    galleryList[activeImageIndex].id,
                    galleryList[activeImageIndex].url
                  )}
                  alt={galleryList[activeImageIndex].caption || `${schoolName} Photo`}
                  fill
                  onError={() => markBroken(galleryList[activeImageIndex].id)}
                  className="object-contain"
                />
              </div>

              {galleryList.length > 1 && (
                <>
                  <button
                    aria-label="Previous photo"
                    onClick={prevImage}
                    className="absolute left-2 top-1/2 -translate-y-1/2 p-3 rounded-full bg-charcoal-900/60 hover:bg-charcoal-900 text-ivory-100 backdrop-blur-md transition-all"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button
                    aria-label="Next photo"
                    onClick={nextImage}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-3 rounded-full bg-charcoal-900/60 hover:bg-charcoal-900 text-ivory-100 backdrop-blur-md transition-all"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </>
              )}
            </div>

            <div className="max-w-4xl mx-auto w-full text-center text-xs text-ivory-300 pb-2">
              {galleryList[activeImageIndex].caption ||
                "Verified photographic capture of campus grounds and learning facilities."}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
