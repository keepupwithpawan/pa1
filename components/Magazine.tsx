"use client";

import Link from "next/link";
import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  motion,
  useSpring,
  useTransform,
  useMotionValue,
  AnimatePresence,
} from "framer-motion";
import type { Block, MagazinePage, PageContent, TileSize } from "../types";

interface PageProps {
  next: () => void;
  prev: () => void;
}

const imageCache = new Set<string>();

// Inject Cloudinary responsive transforms so mobile never downloads a
// full-resolution original. w_900 is plenty for a half-screen magazine page;
// q_auto and f_auto let Cloudinary pick the best quality and format (WebP/AVIF).
function cdnImg(url: string): string {
  return url.replace(
    "/image/upload/",
    "/image/upload/w_900,q_auto,f_auto/",
  );
}

function GhostImage({ src, alt }: { src: string; alt: string }) {
  const [loaded, setLoaded] = useState(() => imageCache.has(src));
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (imgRef.current?.complete) {
      setLoaded(true);
      imageCache.add(src);
    }
  }, [src]);

  const handleLoad = () => {
    setLoaded(true);
    imageCache.add(src);
  };

  return (
    <div className="relative w-full h-full">
      {!loaded && <div className="skeleton-shimmer absolute inset-0" />}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        onLoad={handleLoad}
        className={`w-full h-full object-cover transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"}`}
      />
    </div>
  );
}

// Turns [label](url), *italics* and blank lines into elements.
function RichText({ text }: { text: string }) {
  return text
    .split(/(\[[^\]]+\]\([^)\s]+\)|\*[^*\n]+\*|\n)/)
    .map((part, i) => {
      if (part === "\n") return <br key={i} />;
      const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
      if (link) {
        return (
          <a
            key={i}
            href={link[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-1 text-[#472f7a] hover:opacity-70 transition-all duration-200"
          >
            {link[1]}
          </a>
        );
      }
      if (/^\*[^*]+\*$/.test(part)) {
        return (
          <span key={i} className="italic">
            {part.slice(1, -1)}
          </span>
        );
      }
      return part;
    });
}

function ArticleBlock({ block }: { block: Block }) {
  switch (block.type) {
    case "text":
      return (
        <p className="text-justify">
          <RichText text={block.text} />
        </p>
      );
    case "heading":
      return (
        <h2 className="font-serif text-6xl text-black my-8">{block.text}</h2>
      );
    case "image":
      return block.src ? (
        <img src={cdnImg(block.src)} alt="" className="my-6 w-full" />
      ) : null;
    case "links":
      return (
        <div className="my-4 w-full grid grid-cols-2 lg:flex lg:flex-wrap items-center gap-3 md:gap-4">
          {block.items.map(({ label, color, href }, i) => (
            <a
              key={i}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="relative overflow-hidden flex-1 px-4 py-10 border border-black/10 cursor-pointer group text-white md:text-black md:hover:text-white transition-colors duration-500 flex justify-center items-center"
            >
              <div
                className="absolute inset-0 w-full h-full translate-x-0 md:-translate-x-[105%] md:group-hover:translate-x-0 transition-transform duration-500 ease-[cubic-bezier(0.7,0,0.3,1)] z-0"
                style={{ backgroundColor: color }}
              />
              <span className="relative z-10">{label}</span>
            </a>
          ))}
        </div>
      );
  }
}

const TILE_SPANS: Record<TileSize, string> = {
  small: "col-span-1 row-span-1",
  tall: "col-span-1 row-span-2",
  medium: "md:col-span-2 col-span-1 row-span-2",
  large: "col-span-2 row-span-2",
  full: "md:col-span-3 col-span-2 row-span-2",
};

const SCROLL_AREA =
  "w-full h-full overflow-y-auto p-8 pb-24 flex flex-col [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]";

/** One page's content, without its navigation. Also used by the admin preview. */
export function PageBody({ content }: { content: PageContent }) {
  if (content.kind === "cover") {
    return (
      <div className="w-full h-full relative bg-white">
        <div className="w-full h-[40%] bg-accent flex justify-between items-center p-8">
          <h1 className="mgz-serif text-4xl md:text-6xl font-bold text-white whitespace-pre-line">
            {content.headline}
          </h1>
          <Link
            href="/"
            className="absolute bottom-0 left-0 hover:opacity-80 transition-opacity z-20 cursor-pointer"
          >
            <span className="block mgz-serif text-xl md:text-3xl font-bold px-8 py-6 bg-white text-[#472f7a]">
              pa1.
            </span>
          </Link>
        </div>
        <div
          className="w-full h-[60%] flex bg-cover bg-center"
          style={{ backgroundImage: `url('${cdnImg(content.image)}')` }}
        />
      </div>
    );
  }
  return (
    <div className="w-full h-full relative bg-[#fcfbf9] text-black">
      <div className={SCROLL_AREA}>
        {content.kind === "article" ? (
          content.blocks.map((block, i) => <ArticleBlock key={i} block={block} />)
        ) : (
          <>
            <h1 className="mgz-serif text-4xl md:text-6xl text-center my-2 md:my-4 font-bold text-accent">
              {content.title}
            </h1>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 w-full mt-6 auto-rows-[160px] pb-8 grid-flow-dense">
              {content.images.map((image, i) => (
                <div
                  key={image.src + i}
                  className={`relative overflow-hidden ${TILE_SPANS[image.size]}`}
                >
                  <GhostImage src={cdnImg(image.src)} alt="Artistic gallery item" />
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// After the first page, odd positions sit on the right and turn forwards;
// even positions are the backs of sheets and turn backwards.
function toComponent(page: MagazinePage, index: number, all: MagazinePage[]): React.FC<PageProps> {
  return ({ next, prev }) => {
    const isRight = index % 2 === 1;
    const isLast = index === all.length - 1;
    return (
      <div className="w-full h-full relative">
        <PageBody content={page.content} />
        {index > 0 && !(isRight && isLast) && (
          <button
            onClick={isRight ? next : prev}
            className={`hidden md:block absolute bottom-8 ${isRight ? "right-8" : "left-8"} z-10 px-6 py-2 bg-accent text-white hover:opacity-80 transition-all duration-300 cursor-pointer`}
          >
            {isRight ? "Next Page" : "Previous Page"}
          </button>
        )}
      </div>
    );
  };
}

const BLANK_PAGE: MagazinePage = {
  id: "blank",
  content: { kind: "article", blocks: [] },
};

// ────────────────────────────────────────────────────────────

interface SheetProps {
  index: number;
  front: React.ReactNode;
  back: React.ReactNode;
  isFlipped: boolean;
  isActiveFront: boolean;
  isActiveBack: boolean;
}

function PageSheet({
  index,
  front,
  back,
  isFlipped,
  isActiveFront,
  isActiveBack,
}: SheetProps) {
  // Use a motion value that we update via effect so framer-motion reacts strictly to state changes
  const rotateYMotion = useMotionValue(0);

  useEffect(() => {
    rotateYMotion.set(isFlipped ? -180 : 0);
  }, [isFlipped, rotateYMotion]);

  // Use a spring physics simulation for a realistic, slightly weighty page flip
  const rotateY = useSpring(rotateYMotion, {
    stiffness: 45,
    damping: 15,
    restDelta: 0.05,
    restSpeed: 0.05,
  });

  // Dynamically swap z-index exactly as the page crosses the 90-degree spine
  const zIndex = useTransform(rotateY, (r) => (r < -90 ? index : 50 - index));

  // Dynamic lighting/shadows simulating real-life page shading
  // (gets darker as it turns perpendicular to camera)
  const shadowFront = useTransform(rotateY, [0, -90], [0, 0.15]);
  const shadowBack = useTransform(rotateY, [-90, -180], [0.15, 0]);

  return (
    <motion.div
      className="absolute top-0 left-0 w-full h-full"
      style={{
        rotateY,
        zIndex,
        transformOrigin: "left center",
        transformStyle: "preserve-3d",
      }}
    >
      {/* Front Face (Right Page) */}
      <div
        className="absolute inset-0 bg-white overflow-hidden shadow-[-2px_0_10px_rgba(0,0,0,0.05)]"
        style={{
          backfaceVisibility: "hidden",
          pointerEvents: isActiveFront ? "auto" : "none",
        }}
      >
        {front}
        <motion.div
          className="pointer-events-none absolute inset-0 bg-black"
          style={{ opacity: shadowFront }}
        />
      </div>

      {/* Back Face (Left Page) */}
      <div
        className="absolute inset-0 bg-white overflow-hidden shadow-[2px_0_10px_rgba(0,0,0,0.05)]"
        style={{
          backfaceVisibility: "hidden",
          transform: "rotateY(-180deg)",
          pointerEvents: isActiveBack ? "auto" : "none",
        }}
      >
        {back}
        <motion.div
          className="pointer-events-none absolute inset-0 bg-black"
          style={{ opacity: shadowBack }}
        />
      </div>
    </motion.div>
  );
}

function MobileMagazine({ pages }: { pages: React.FC<PageProps>[] }) {
  const [currentPage, setCurrentPage] = useState(0);

  const next = () => {
    if (currentPage < pages.length - 1) setCurrentPage((c) => c + 1);
  };
  const prev = () => {
    if (currentPage > 0) setCurrentPage((c) => c - 1);
  };

  const Page = pages[currentPage];

  return (
    <div className="w-full h-[100dvh] relative overflow-hidden bg-[#fcfbf9] text-black">
      {/* Top Progress Bar for stunning feel */}
      <div className="absolute top-0 left-0 w-full h-1 bg-black/10 z-50">
        <motion.div
          className="h-full bg-accent"
          initial={{ width: 0 }}
          animate={{ width: `${((currentPage + 1) / pages.length) * 100}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={currentPage}
          initial={{ opacity: 0, scale: 0.95, filter: "blur(4px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          exit={{ opacity: 0, scale: 1.05, filter: "blur(4px)" }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="w-full h-full absolute inset-0 shadow-2xl"
          drag="x"
          dragDirectionLock
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.2}
          onDragEnd={(e, { offset, velocity }) => {
            if (offset.x < -50 || velocity.x < -200) {
              next();
            } else if (offset.x > 50 || velocity.x > 200) {
              prev();
            }
          }}
        >
          <Page next={next} prev={prev} />
        </motion.div>
      </AnimatePresence>

      {/* Global Mobile Controls (Floating) */}
      <div className="pointer-events-none absolute bottom-6 w-full flex justify-between px-6 z-40">
        {currentPage > 0 ? (
          <button
            onClick={prev}
            className="pointer-events-auto px-6 py-2 bg-accent text-white hover:opacity-80 transition-all duration-300 cursor-pointer"
          >
            Previous
          </button>
        ) : (
          <div />
        )}

        {currentPage < pages.length - 1 ? (
          <button
            onClick={next}
            className="pointer-events-auto px-6 py-2 bg-accent text-white hover:opacity-80 transition-all duration-300 cursor-pointer"
          >
            Next
          </button>
        ) : (
          <div />
        )}
      </div>
    </div>
  );
}

export function Magazine({ pages }: { pages: MagazinePage[] }) {
  // The desktop book needs an even number of pages, so that the last spread
  // has a right-hand page to turn. Memoised to keep component identity stable.
  const bookPages = useMemo(() => {
    const padded = [...pages];
    while (padded.length < 2 || padded.length % 2) padded.push(BLANK_PAGE);
    return padded.map(toComponent);
  }, [pages]);
  const mobilePages = useMemo(() => pages.map(toComponent), [pages]);

  const [currentSpread, setCurrentSpread] = useState(0);

  const maxSpreads = Math.floor((bookPages.length - 1) / 2);

  const next = () => {
    if (currentSpread < maxSpreads) setCurrentSpread((c) => c + 1);
  };

  const prev = () => {
    if (currentSpread > 0) setCurrentSpread((c) => c - 1);
  };

  // Convert linear array of pages into 3D physical sheets (front/back mapping)
  const sheets = [];
  for (let i = 1; i < bookPages.length; i += 2) {
    const FrontPage = bookPages[i];
    const BackPage = bookPages[i + 1];

    sheets.push({
      front: <FrontPage next={next} prev={prev} />,
      back: BackPage ? (
        <BackPage next={next} prev={prev} />
      ) : (
        <div className="w-full h-full bg-[#fcfbf9]" /> // Blank paper if odd amount of pages
      ),
    });
  }

  const BaseLeftPage = bookPages[0];

  return (
    <>
      <div className="block md:hidden">
        <MobileMagazine pages={mobilePages} />
      </div>
      <main
        className="hidden md:flex relative w-full h-screen justify-center items-center bg-[#f0f0f0] overflow-hidden"
        style={{ perspective: "3000px" }}
      >
        <div
          className="flex w-full h-full shadow-2xl relative"
          style={{ transformStyle: "preserve-3d" }}
        >
          {/* Foundation Left Page (Never moves) */}
          <div className="w-1/2 h-full z-0 overflow-hidden relative border-r border-black/10">
            <BaseLeftPage next={next} prev={prev} />
          </div>

          {/* Foundation Right Page (Container for dynamically turning sheets) */}
          <div
            className="w-1/2 h-full relative z-10"
            style={{ transformStyle: "preserve-3d" }}
          >
            {sheets.map((sheet, idx) => (
              <PageSheet
                key={idx}
                index={idx + 1} // 1-indexed to keep z-index logic clean
                front={sheet.front}
                back={sheet.back}
                isFlipped={idx < currentSpread} // if index < currentSpread, the sheet should be rotated -180deg
                isActiveFront={idx === currentSpread}
                isActiveBack={idx === currentSpread - 1}
              />
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
