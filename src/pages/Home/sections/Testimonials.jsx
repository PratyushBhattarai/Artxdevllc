// src/pages/Home/sections/Testimonials.jsx
//
// Client video reviews.
// To add another review: put the video in public/videos/, a cover image in src/assets/,
// then add one entry to TESTIMONIALS below.

import { useRef, useState } from 'react';
import joshPoster from '../../../assets/testimonial-josh-poster.jpg';

const TESTIMONIALS = [
  {
    name: 'Josh',
    company: 'RRLC LLC',
    business: 'DoubleR LawnCare',
    project: 'Website design & development',
    video: '/videos/testimonial-josh-rrlcllc.mp4',
    poster: joshPoster,
    link: 'https://rrlcllc.com',
  },
];

const VideoReview = ({ review, index }) => {
  const videoRef = useRef(null);
  const [started, setStarted] = useState(false);

  const play = () => {
    const v = videoRef.current;
    if (!v) return;
    setStarted(true);
    v.play().catch(() => {});
  };

  return (
    <figure className="ts-card" data-reveal="up" style={{ '--d': `${0.1 + index * 0.1}s` }}>
      <div className="ts-video-wrap">
        <video
          ref={videoRef}
          className="ts-video"
          src={review.video}
          poster={review.poster}
          preload="metadata"
          playsInline
          controls={started}
          controlsList="nodownload noplaybackrate"
          disablePictureInPicture
          onContextMenu={(e) => e.preventDefault()}
          onEnded={() => setStarted(false)}
        />
        {!started && (
          <button type="button" className="ts-play" onClick={play} aria-label={`Play ${review.name}'s video review`}>
            <span className="ts-play-btn" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" /></svg>
            </span>
            <span className="ts-play-label">Watch {review.name}&apos;s review</span>
          </button>
        )}
      </div>

      <figcaption className="ts-meta">
        <span className="ts-avatar" aria-hidden="true">{review.name.charAt(0)}</span>
        <span className="ts-who">
          <strong className="ts-name">{review.name}</strong>
          <span className="ts-company">
            {review.link ? (
              <a href={review.link} target="_blank" rel="noopener noreferrer">{review.company}</a>
            ) : review.company}
            {review.business && <> · {review.business}</>}
          </span>
        </span>
      </figcaption>
    </figure>
  );
};

const Testimonials = () => (
  <div className="ts-outer">
    <section className="ts-section">
      <div className="ts-glow" aria-hidden="true" />

      <div className="ts-layout">
        {/* Left: heading */}
        <div className="ts-intro">
          <p className="ax-eyebrow" data-reveal="left">Testimonials</p>
          <h2 className="ts-title" data-reveal="up" style={{ '--d': '0.1s' }}>
            What clients say
          </h2>
          <p className="ts-sub" data-reveal="up" style={{ '--d': '0.18s' }}>
            Real reviews from the businesses we&apos;ve built for – in their own words.
          </p>
          <ul className="ts-points" data-reveal="up" style={{ '--d': '0.26s' }}>
            {TESTIMONIALS.map((r) => (
              <li key={r.name}>
                <span className="ts-point-dot" aria-hidden="true" />
                {r.project} for <strong>{r.business || r.company}</strong>
              </li>
            ))}
          </ul>
        </div>

        {/* Right: video reviews */}
        <div className={`ts-videos ts-videos--${Math.min(TESTIMONIALS.length, 3)}`}>
          {TESTIMONIALS.map((r, i) => (
            <VideoReview key={r.video} review={r} index={i} />
          ))}
        </div>
      </div>
    </section>

    <style>{`
      .ts-outer { background: #000000; padding: 0; }
      .ts-section {
        position: relative; background: #000000; padding: 6rem 5%;
        overflow: hidden;
      }
      .ts-glow {
        position: absolute; bottom: -250px; left: -150px; width: 650px; height: 650px;
        border-radius: 50%; pointer-events: none;
        background: radial-gradient(circle, rgba(255,255,255,0.05), transparent 65%);
      }

      .ts-layout {
        position: relative; z-index: 1; max-width: 1200px; margin: 0 auto;
        display: grid; grid-template-columns: 1fr auto; gap: 4rem; align-items: center;
      }

      .ts-title {
        color: #FFFFFF; font-family: 'Inknut Antiqua', serif;
        font-size: 3.5rem; font-weight: 400; line-height: 1.2; margin: 0;
      }
      .ts-sub {
        max-width: 440px; margin: 1.25rem 0 2rem;
        color: #A1A1A1; font-family: 'Inter', sans-serif; font-size: 1.05rem; line-height: 1.7;
      }
      .ts-points { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 0.7rem; }
      .ts-points li {
        display: block; line-height: 1.6;
        color: #8A8A8A; font-family: 'Hind', sans-serif; font-size: 0.95rem;
      }
      .ts-points strong { color: #FFFFFF; font-weight: 600; }
      .ts-point-dot { display: inline-block; width: 6px; height: 6px; margin: 0 10px 2px 0; border-radius: 50%; background: #00A3FF; vertical-align: middle; }

      /* ---------- video cards ---------- */
      .ts-videos { display: grid; gap: 1.5rem; }
      .ts-videos--2 { grid-template-columns: repeat(2, 300px); }
      .ts-videos--3 { grid-template-columns: repeat(3, 260px); }
      .ts-card { margin: 0; width: 320px; max-width: 100%; }
      .ts-videos--2 .ts-card, .ts-videos--3 .ts-card { width: 100%; }

      .ts-video-wrap {
        position: relative; overflow: hidden; border-radius: 26px;
        aspect-ratio: 9 / 16; background: #111111;
        border: 1px solid rgba(255,255,255,0.12);
        box-shadow: 0 40px 80px -40px rgba(0,0,0,0.9);
        -webkit-transform: translateZ(0); transform: translateZ(0);
      }
      .ts-video { width: 100%; height: 100%; object-fit: cover; display: block; background: #000; }

      .ts-play {
        position: absolute; inset: 0; z-index: 2;
        display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 0.9rem;
        padding: 0 1rem 2rem; border: none; cursor: pointer;
        background: linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.1) 45%, rgba(0,0,0,0) 60%);
        color: #FFFFFF; font-family: 'Hind', sans-serif;
        -webkit-tap-highlight-color: transparent;
      }
      .ts-play-btn {
        width: 64px; height: 64px; border-radius: 50%;
        display: grid; place-items: center;
        background: #FFFFFF; color: #000000;
        box-shadow: 0 0 0 8px rgba(255,255,255,0.15);
        transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.4s ease;
      }
      .ts-play-btn svg { width: 24px; height: 24px; fill: currentColor; margin-left: 3px; }
      .ts-play:hover .ts-play-btn { transform: scale(1.08); box-shadow: 0 0 0 12px rgba(255,255,255,0.12); }
      .ts-play-label { font-size: 0.95rem; font-weight: 600; letter-spacing: 0.3px; }

      .ts-meta { display: flex; align-items: center; gap: 12px; margin-top: 1.1rem; }
      .ts-avatar {
        width: 42px; height: 42px; border-radius: 50%; flex-shrink: 0;
        display: grid; place-items: center;
        background: #FFFFFF; color: #000000;
        font-family: 'Kantumruy Pro', sans-serif; font-weight: 700; font-size: 1.1rem;
      }
      .ts-who { display: flex; flex-direction: column; line-height: 1.35; }
      .ts-name { color: #FFFFFF; font-family: 'Kantumruy Pro', sans-serif; font-size: 1.05rem; }
      .ts-company { color: #8A8A8A; font-family: 'Hind', sans-serif; font-size: 0.88rem; }
      .ts-company a { color: #CFCFCF; text-decoration: none; border-bottom: 1px solid rgba(255,255,255,0.25); }
      .ts-company a:hover { color: #FFFFFF; border-color: #FFFFFF; }

      @media (max-width: 900px) {
        .ts-layout { grid-template-columns: 1fr; gap: 2.5rem; justify-items: center; }
        .ts-intro { justify-self: stretch; }
        .ts-videos { justify-self: stretch; }
        .ts-videos--2, .ts-videos--3 { grid-template-columns: 1fr; width: 100%; max-width: 320px; }
      }
      @media (max-width: 640px) {
        .ts-section { padding: 4rem 6%; }
        .ts-title { font-size: 2.4rem; }
        .ts-sub { margin: 1rem 0 1.5rem; font-size: 0.98rem; }
        .ts-card { width: min(300px, 100%); margin: 0 auto; }
        .ts-play-btn { width: 56px; height: 56px; }
      }
    `}</style>
  </div>
);

export default Testimonials;
