import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';

export default function HorizontalProjectGallery({ projects, onSelectProject }) {
  const trackRef = useRef(null);
  const dragRef = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });
  const [activeIndex, setActiveIndex] = useState(0);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const updateScrollState = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const { scrollLeft, scrollWidth, clientWidth } = track;
    setCanPrev(scrollLeft > 12);
    setCanNext(scrollLeft + clientWidth < scrollWidth - 12);

    const cardWidth = track.firstElementChild?.getBoundingClientRect().width || 420;
    const approxIdx = Math.round(scrollLeft / (cardWidth + 24));
    setActiveIndex(Math.max(0, Math.min(projects.length - 1, approxIdx)));
  }, [projects.length]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;
    updateScrollState();
    track.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState, { passive: true });
    return () => {
      track.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, [updateScrollState]);

  const scrollToCard = (index) => {
    const track = trackRef.current;
    if (!track) return;
    const clamped = Math.max(0, Math.min(projects.length - 1, index));
    const child = track.children[clamped];
    if (child) {
      track.scrollTo({
        left: child.offsetLeft,
        behavior: 'smooth',
      });
    }
  };

  // Drag-to-scroll on desktop
  const handleMouseDown = (e) => {
    const track = trackRef.current;
    if (!track) return;
    dragRef.current = {
      active: true,
      startX: e.pageX,
      scrollLeft: track.scrollLeft,
      moved: false,
    };
  };

  const handleMouseMove = (e) => {
    if (!dragRef.current.active) return;
    const track = trackRef.current;
    if (!track) return;
    const dx = e.pageX - dragRef.current.startX;
    if (Math.abs(dx) > 6) dragRef.current.moved = true;
    track.scrollLeft = dragRef.current.scrollLeft - dx;
  };

  const handleMouseUp = () => {
    dragRef.current.active = false;
  };

  // 3D Tilt + Spotlight Cursor Lighting per card
  const handleCardPointerMove = (e) => {
    if (e.pointerType !== 'mouse') return;
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const nx = x / Math.max(1, rect.width) - 0.5;
    const ny = y / Math.max(1, rect.height) - 0.5;

    card.style.setProperty('--spot-x', `${x.toFixed(1)}px`);
    card.style.setProperty('--spot-y', `${y.toFixed(1)}px`);
    card.style.transform = `perspective(950px) rotateX(${(-ny * 7.5).toFixed(2)}deg) rotateY(${(nx * 8.5).toFixed(2)}deg) translate3d(0, -4px, 0)`;
  };

  const handleCardPointerLeave = (e) => {
    const card = e.currentTarget;
    card.style.transform = '';
    card.classList.remove('is-tilting');
  };

  const handleCardPointerEnter = (e) => {
    if (e.pointerType === 'mouse') {
      e.currentTarget.classList.add('is-tilting');
    }
  };

  return (
    <div className="gallery-shell">
      <div className="gallery-controls-row">
        <div className="gallery-dots" role="tablist" aria-label="Project slides">
          {projects.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={activeIndex === idx}
              aria-label={`Jump to ${p.title}`}
              className={`gallery-dot ${activeIndex === idx ? 'is-active' : ''}`}
              onClick={() => scrollToCard(idx)}
            />
          ))}
        </div>

        <div className="gallery-arrows">
          <button
            type="button"
            className="gallery-arrow-btn"
            data-magnetic
            disabled={!canPrev}
            onClick={() => scrollToCard(activeIndex - 1)}
            aria-label="Previous project"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            className="gallery-arrow-btn"
            data-magnetic
            disabled={!canNext}
            onClick={() => scrollToCard(activeIndex + 1)}
            aria-label="Next project"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        className="gallery-track"
        data-velocity-blur
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {projects.map((project, idx) => (
          <article
            key={project.id}
            className="gallery-slide work-card"
            data-jelly
            data-jelly-weight={(0.85 + (idx % 2) * 0.16).toFixed(2)}
          >
            <button
              type="button"
              className="work-card__trigger tilt-spotlight-card"
              onPointerEnter={handleCardPointerEnter}
              onPointerMove={handleCardPointerMove}
              onPointerLeave={handleCardPointerLeave}
              onClick={() => {
                if (dragRef.current.moved) return;
                onSelectProject(project);
              }}
            >
              <div
                className="work-card__visual"
                style={{ background: project.gradient }}
              >
                <div
                  className="work-card__visual-grid"
                  data-parallax
                  data-parallax-speed="0.035"
                  aria-hidden="true"
                />
                <div className="work-card__spotlight" aria-hidden="true" />
                <div className="work-card__visual-top">
                  <span className="work-card__index">{project.index}</span>
                  <span className="work-card__year">{project.tag}</span>
                </div>
                <div className="work-card__visual-center">
                  <span className="work-card__monogram">{project.title}</span>
                </div>
                <div className="work-card__visual-arrow" aria-hidden="true">
                  <ArrowUpRight size={18} />
                </div>
              </div>

              <div className="work-card__body">
                <div className="work-card__head">
                  <h3>{project.title}</h3>
                  <span className="work-card__category">{project.subtitle}</span>
                </div>
                <p className="work-card__summary">{project.summary}</p>
                <div className="work-card__metrics">
                  {project.stack.map((tech) => (
                    <span key={tech} className="metric-chip">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
