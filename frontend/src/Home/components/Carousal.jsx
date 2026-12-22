import React, { useRef } from "react";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";

const photos = [
  { src: "/assets/Raid3.jpeg", alt: "RAID members together after a session" },
  { src: "/assets/Raid1.jpeg", alt: "A RAID talk in a full lecture hall" },
  { src: "/assets/Raid5.jpeg", alt: "Members gathered around a paper on screen" },
  { src: "/assets/Raid2.jpeg", alt: "A presenter explaining slides to the class" },
  { src: "/assets/Raid4.jpeg", alt: "The RAID team in the meeting room" },
];

export const SwipeCarousel = () => {
  const stripRef = useRef(null);

  const move = (direction) => {
    const strip = stripRef.current;
    const slide = strip.firstElementChild.getBoundingClientRect().width;
    strip.scrollBy({ left: direction * slide, behavior: "smooth" });
  };

  return (
    <section className="py-20" aria-label="Memories">
      <div className="wrap mb-10 flex flex-wrap items-end justify-between gap-6">
        <div data-quiet>
          <h2 className="title-lg">Memories</h2>
          <p className="lede mt-5">Talks, paper sessions and the people who made them.</p>
        </div>
        <div className="flex gap-3">
          <button type="button" className="btn btn-quiet !px-4" onClick={() => move(-1)} aria-label="Previous photo">
            <FiArrowLeft size={20} />
          </button>
          <button type="button" className="btn btn-quiet !px-4" onClick={() => move(1)} aria-label="Next photo">
            <FiArrowRight size={20} />
          </button>
        </div>
      </div>
      <ul
        ref={stripRef}
        tabIndex={0}
        aria-label="Photos"
        className="flex snap-x gap-5 overflow-x-auto px-[max(var(--gutter),calc((100vw-100rem)/2+var(--gutter)))] [scroll-padding-inline:max(var(--gutter),calc((100vw-100rem)/2+var(--gutter)))]"
      >
        {photos.map((photo) => (
          <li key={photo.src} className="w-[min(82vw,44rem)] flex-none snap-start">
            <img
              src={photo.src}
              alt={photo.alt}
              loading="lazy"
              className="cut-img aspect-[4/3] w-full object-cover"
              style={{ "--cut": "40px" }}
            />
          </li>
        ))}
      </ul>
    </section>
  );
};
