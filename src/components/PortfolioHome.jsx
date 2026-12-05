import { useCallback, useEffect, useRef, useState } from 'react';
import { LayoutGroup, MotionConfig, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Award,
  BookOpen,
  Briefcase,
  Check,
  Copy,
  Disc,
  FileText,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import {
  ACHIEVEMENTS,
  CERTIFICATIONS,
  EDUCATION,
  EXPERIENCE,
  LEADERSHIP,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
} from '../data/portfolioData';
import useJellyScroll from '../hooks/useJellyScroll';
import ParticlePortrait from './ParticlePortrait';
import HorizontalProjectGallery from './HorizontalProjectGallery';
import MorphingText from './MorphingText';

const NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'contact', label: 'Contact' },
];

function StrokeRevealHeading({ children, className = '' }) {
  return (
    <div className={`typo-reveal-block ${className}`} data-scroll-reveal>
      <div className="typo-reveal-mask">
        <h2 className="section-title typo-reveal-text">{children}</h2>
      </div>
      <svg
        className="stroke-accent-svg"
        viewBox="0 0 180 10"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M2 6.5 C46 2.5, 118 8.5, 178 3.5"
          pathLength="1"
          className="stroke-accent-path"
        />
      </svg>
    </div>
  );
}

export default function PortfolioHome({ visible, onReplayIntro }) {
  const containerRef = useRef(null);
  const elasticStageRef = useRef(null);
  const navHeaderRef = useRef(null);
  const navLinksRef = useRef(null);
  const navLinkRefs = useRef({});
  const closeBtnRef = useRef(null);
  const activeNavRef = useRef('about');
  const scrollLockRef = useRef(null);

  const [selectedProject, setSelectedProject] = useState(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [formState, setFormState] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  // Liquid navigation state
  const [activeNav, setActiveNav] = useState('about');
  const [hoveredNav, setHoveredNav] = useState(null);

  useJellyScroll(containerRef, elasticStageRef, visible && !selectedProject);

  // Keep active item centered inside horizontally scrollable mobile/tablet nav rail
  const syncMobileNavRail = useCallback((id) => {
    const navWrap = navLinksRef.current;
    const el = navLinkRefs.current[id];
    if (!navWrap || !el) return;
    if (navWrap.scrollWidth <= navWrap.clientWidth + 2) return;
    const targetLeft = el.offsetLeft - (navWrap.clientWidth - el.offsetWidth) * 0.5;
    navWrap.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: 'smooth',
    });
  }, []);

  useEffect(() => {
    activeNavRef.current = activeNav;
    syncMobileNavRail(activeNav);
  }, [activeNav, syncMobileNavRail]);

  // Smooth click navigation with scroll-spy lock so intermediate sections don't flicker
  const handleNavClick = useCallback((e, id) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (!target) return;

    setHoveredNav(null);
    setActiveNav(id);
    activeNavRef.current = id;

    const navHeight = navHeaderRef.current?.getBoundingClientRect().height || 72;
    const targetScrollY =
      id === 'about'
        ? 0
        : Math.max(0, window.scrollY + target.getBoundingClientRect().top - navHeight + 2);

    scrollLockRef.current = {
      targetId: id,
      targetY: targetScrollY,
      expiresAt: performance.now() + 950,
    };

    window.scrollTo({
      top: targetScrollY,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  }, []);

  // Precision scroll-spy + scroll-triggered typography & stroke reveals
  useEffect(() => {
    if (!visible) return undefined;
    const container = containerRef.current;
    if (!container) return undefined;

    const revealTargets = Array.from(container.querySelectorAll('[data-scroll-reveal]'));
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-inview');
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2, rootMargin: '0px 0px -40px 0px' }
    );
    revealTargets.forEach((el) => revealObs.observe(el));

    let spyRaf = 0;

    const evaluateActiveSection = () => {
      spyRaf = 0;
      const now = performance.now();
      const lock = scrollLockRef.current;

      if (lock) {
        if (now < lock.expiresAt && Math.abs(window.scrollY - lock.targetY) > 10) {
          return;
        }
        scrollLockRef.current = null;
      }

      const scrollY = window.scrollY;
      const vh = window.innerHeight || 900;
      const docH = document.documentElement.scrollHeight;
      const navHeight = navHeaderRef.current?.getBoundingClientRect().height || 72;

      let nextId = NAV_ITEMS[0].id;

      if (scrollY <= 36) {
        nextId = NAV_ITEMS[0].id;
      } else if (scrollY + vh >= docH - 28) {
        nextId = NAV_ITEMS[NAV_ITEMS.length - 1].id;
      } else {
        const anchorLine = navHeight + vh * 0.26;
        for (let i = 0; i < NAV_ITEMS.length; i += 1) {
          const el = document.getElementById(NAV_ITEMS[i].id);
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          if (rect.top <= anchorLine) {
            nextId = NAV_ITEMS[i].id;
          }
        }
      }

      if (nextId !== activeNavRef.current) {
        activeNavRef.current = nextId;
        setActiveNav(nextId);
      }
    };

    const scheduleSpy = () => {
      // If user scrolls manually while cursor rests over navbar, let active section take priority
      setHoveredNav((prev) => (prev !== null ? null : prev));
      if (!spyRaf) {
        spyRaf = requestAnimationFrame(evaluateActiveSection);
      }
    };

    const releaseClickLock = () => {
      scrollLockRef.current = null;
    };

    evaluateActiveSection();
    window.addEventListener('scroll', scheduleSpy, { passive: true });
    window.addEventListener('resize', scheduleSpy, { passive: true });
    window.addEventListener('wheel', releaseClickLock, { passive: true });
    window.addEventListener('touchstart', releaseClickLock, { passive: true });

    return () => {
      revealObs.disconnect();
      window.removeEventListener('scroll', scheduleSpy);
      window.removeEventListener('resize', scheduleSpy);
      window.removeEventListener('wheel', releaseClickLock);
      window.removeEventListener('touchstart', releaseClickLock);
      if (spyRaf) cancelAnimationFrame(spyRaf);
    };
  }, [visible]);

  useEffect(() => {
    if (!selectedProject) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    closeBtnRef.current?.focus();
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.email.trim()) return;
    setSubmitted(true);
  };

  return (
    <div
      ref={containerRef}
      className={`portfolio-home ${visible ? 'is-revealed' : ''}`}
      aria-hidden={!visible}
    >
      <div className="editorial-grain-overlay editorial-grain-overlay--site" aria-hidden="true" />
      {/* Shared SVG Liquid Distortion Filter Definition */}
      <svg className="svg-filters-defs" aria-hidden="true">
        <defs>
          <filter id="liquid-distort-filter" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.018 0.036"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="8"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Top Sticky Liquid Navigation with Framer Motion layoutId */}
      <MotionConfig reducedMotion="user">
        <header ref={navHeaderRef} className="home-nav">
          <div className="home-container home-nav__inner">
            <a
              href="#about"
              className="home-brand"
              data-magnetic
              onClick={(e) => handleNavClick(e, 'about')}
            >
              <span className="home-brand__dot" aria-hidden="true" />
              <span>{PROFILE.monogram}</span>
            </a>

            <LayoutGroup id="portfolio-nav">
              <nav
                ref={navLinksRef}
                className="home-nav__links"
                aria-label="Portfolio sections"
                onMouseLeave={() => setHoveredNav(null)}
              >
                {NAV_ITEMS.map((item) => {
                  const pillTarget = hoveredNav ?? activeNav;
                  const isPillHere = pillTarget === item.id;
                  const isActiveSection = activeNav === item.id;
                  return (
                    <a
                      key={item.id}
                      ref={(el) => {
                        navLinkRefs.current[item.id] = el;
                      }}
                      href={`#${item.id}`}
                      className={`nav-link-item ${isPillHere ? 'is-active' : ''} ${isActiveSection ? 'is-current' : ''}`}
                      aria-current={isActiveSection ? 'location' : undefined}
                      onClick={(e) => handleNavClick(e, item.id)}
                      onMouseEnter={() => setHoveredNav(item.id)}
                      onFocus={() => setHoveredNav(item.id)}
                      onBlur={() => setHoveredNav(null)}
                    >
                      {isPillHere && (
                        <motion.span
                          layoutId="activeNavPill"
                          className="nav-liquid-pill"
                          aria-hidden="true"
                          transition={{
                            type: 'spring',
                            stiffness: 380,
                            damping: 29,
                            mass: 0.85,
                          }}
                        />
                      )}
                      <span className="nav-link-label">{item.label}</span>
                    </a>
                  );
                })}
              </nav>
            </LayoutGroup>

            <button
              type="button"
              className="replay-portal-btn"
              data-magnetic
              onClick={onReplayIntro}
              title="Replay the letter O portal intro"
            >
              <Disc size={15} strokeWidth={2} aria-hidden="true" />
              <span>Portal Intro</span>
            </button>
          </div>
        </header>
      </MotionConfig>

      <div ref={elasticStageRef} className="elastic-scroll-stage">
        <main id="top">
          {/* Hero & About Section — Primary Warm Cream */}
          <section id="about" className="section-band section-band--cream">
            <div className="home-hero home-container">
              <div className="hero-grid" data-jelly data-jelly-weight="0.68">
                <div className="hero-copy-col">
                  <div className="hero-meta reveal-item" style={{ '--stagger': '70ms' }}>
                    <span className="availability-pill">
                      <span className="availability-pill__pulse" aria-hidden="true" />
                      {PROFILE.title}
                    </span>
                    <span className="hero-location">
                      <MapPin size={13} aria-hidden="true" />
                      {PROFILE.location}
                    </span>
                  </div>

                  <h1 className="hero-title reveal-item" style={{ '--stagger': '140ms' }}>
                    Hi, I’m <em>{PROFILE.name}</em> — building{' '}
                    <MorphingText active={visible} />
                  </h1>

                  <p className="hero-subtitle reveal-item" style={{ '--stagger': '210ms' }}>
                    {PROFILE.summary}
                  </p>

                  <div className="hero-actions reveal-item" style={{ '--stagger': '270ms' }}>
                    <a
                      href="#projects"
                      className="btn-primary"
                      data-magnetic
                      onClick={(e) => handleNavClick(e, 'projects')}
                    >
                      <span>Explore Projects</span>
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                    <a
                      href={PROFILE.resumePdf}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-secondary"
                      data-magnetic
                    >
                      <FileText size={15} aria-hidden="true" />
                      <span>View Resume</span>
                    </a>
                    <a
                      href={PROFILE.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="icon-link-btn"
                      data-magnetic
                      aria-label="GitHub profile"
                      title="GitHub"
                    >
                      <Github size={17} aria-hidden="true" />
                    </a>
                    <a
                      href={PROFILE.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="icon-link-btn"
                      data-magnetic
                      aria-label="LinkedIn profile"
                      title="LinkedIn"
                    >
                      <Linkedin size={17} aria-hidden="true" />
                    </a>
                  </div>
                </div>

                {/* Uploaded Profile Image with Particle Dissipation + Liquid Hover + Parallax */}
                <div
                  className="hero-portrait-col reveal-item"
                  style={{ '--stagger': '200ms' }}
                  data-parallax
                  data-parallax-speed="-0.045"
                >
                  <ParticlePortrait
                    src={PROFILE.profileImage}
                    alt="Portrait of Balaji A"
                    name={PROFILE.name}
                    subtitle="B.Tech AI & DS · CGPA 7.96"
                    badge="2024–2028"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Work Experience — Soft Beige */}
          <section id="experience" className="section-band section-band--beige">
            <div className="home-section home-container">
              <div className="section-heading-group" data-jelly data-jelly-weight="0.72">
                <div className="section-label-row">
                  <Briefcase size={15} aria-hidden="true" />
                  <span className="section-eyebrow">WORK EXPERIENCE</span>
                </div>
                <StrokeRevealHeading>Internships &amp; Engineering</StrokeRevealHeading>
              </div>

              <div className="experience-grid">
                {EXPERIENCE.map((exp, idx) => (
                  <article
                    key={exp.id}
                    className="resume-card"
                    data-jelly
                    data-jelly-weight={(0.88 + idx * 0.08).toFixed(2)}
                  >
                    <div className="resume-card__top">
                      <div className="resume-card__identity">
                        <h3>{exp.role}</h3>
                        <span className="resume-card__org">{exp.company}</span>
                      </div>
                      <span className="period-pill">{exp.period}</span>
                    </div>
                    <ul className="bullet-list">
                      {exp.points.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* Education & Certifications — Warm Cream */}
          <section id="education" className="section-band section-band--cream">
            <div className="home-section home-container">
              <div className="section-heading-group" data-jelly data-jelly-weight="0.72">
                <div className="section-label-row">
                  <GraduationCap size={15} aria-hidden="true" />
                  <span className="section-eyebrow">EDUCATION</span>
                </div>
                <StrokeRevealHeading>Academic Foundation</StrokeRevealHeading>
              </div>

              <div className="education-stack" data-jelly data-jelly-weight="0.86">
                {EDUCATION.map((edu) => (
                  <article key={edu.degree} className="resume-card edu-card">
                    <div className="edu-card__row">
                      <div className="edu-card__info">
                        <h3>{edu.degree}</h3>
                        <span className="resume-card__org">{edu.institution}</span>
                        <div className="edu-highlight">
                          <Sparkles size={14} aria-hidden="true" />
                          <span>{edu.highlight}</span>
                        </div>
                      </div>
                      <span className="period-pill edu-card__period">{edu.period}</span>
                    </div>
                  </article>
                ))}

                <div id="certifications" className="certifications-subsection">
                  <div className="section-label-row">
                    <BookOpen size={15} aria-hidden="true" />
                    <span className="section-eyebrow">CERTIFICATIONS</span>
                  </div>
                  <div className="certifications-stack">
                    {CERTIFICATIONS.map((cert) => (
                      <article key={cert.title} className="resume-card cert-card">
                        <div className="edu-card__row">
                          <div className="edu-card__info">
                            <h3 className="cert-title">{cert.title}</h3>
                            <span className="resume-card__org">{cert.issuer}</span>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Skills — Soft Beige */}
          <section id="skills" className="section-band section-band--beige">
            <div className="home-section home-container">
              <div className="section-header" data-jelly data-jelly-weight="0.72">
                <div>
                  <span className="section-eyebrow">TECHNICAL &amp; CORE COMPETENCIES</span>
                  <StrokeRevealHeading>Skills &amp; Stack</StrokeRevealHeading>
                </div>
                <p className="section-caption">
                  Machine learning pipelines, deep learning architectures, full-stack web
                  integration, and data analysis.
                </p>
              </div>

              <div className="skills-grid">
                {SKILL_GROUPS.map((group, idx) => (
                  <div
                    key={group.id}
                    className="skill-group-card"
                    data-jelly
                    data-jelly-weight={(0.82 + (idx % 3) * 0.1).toFixed(2)}
                  >
                    <h3>{group.title}</h3>
                    <div className="skill-chips">
                      {group.items.map((item) => (
                        <span key={item} className="skill-chip">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Horizontal 3D-Tilt Project Gallery — Warm Cream */}
          <section id="projects" className="section-band section-band--cream">
            <div className="home-section home-container">
              <div className="section-header" data-jelly data-jelly-weight="0.72">
                <div>
                  <span className="section-eyebrow">PROJECTS</span>
                  <StrokeRevealHeading>Selected AI &amp; Software Builds</StrokeRevealHeading>
                </div>
                <p className="section-caption">
                  Drag, swipe, or use the controls to explore. Click any card for architecture
                  highlights and technologies.
                </p>
              </div>

              <HorizontalProjectGallery
                projects={PROJECTS}
                onSelectProject={setSelectedProject}
              />
            </div>
          </section>

          {/* Achievements & Leadership — Soft Beige */}
          <section id="achievements" className="section-band section-band--beige">
            <div className="home-section home-container">
              <div className="split-layout">
                <div data-jelly data-jelly-weight="0.85">
                  <div className="section-label-row">
                    <Trophy size={15} aria-hidden="true" />
                    <span className="section-eyebrow">ACHIEVEMENTS</span>
                  </div>
                  <StrokeRevealHeading>Hackathon Wins &amp; Honors</StrokeRevealHeading>

                  <div className="timeline-stack">
                    {ACHIEVEMENTS.map((ach) => (
                      <article key={ach.title} className="achievement-card" data-jelly data-jelly-weight="1.0">
                        <span className="achievement-badge">
                          <Award size={13} aria-hidden="true" />
                          {ach.badge}
                        </span>
                        <h3>{ach.title}</h3>
                        <span className="achievement-sub">{ach.subtitle}</span>
                        <p>{ach.description}</p>
                      </article>
                    ))}
                  </div>
                </div>

                <div data-jelly data-jelly-weight="0.92">
                  <div className="section-label-row">
                    <Users size={15} aria-hidden="true" />
                    <span className="section-eyebrow">LEADERSHIP &amp; RESPONSIBILITIES</span>
                  </div>
                  <StrokeRevealHeading>Campus &amp; Community Roles</StrokeRevealHeading>

                  <div className="timeline-stack">
                    {LEADERSHIP.map((item) => (
                      <article key={item.role} className="resume-card" data-jelly data-jelly-weight="0.95">
                        <div className="resume-card__top">
                          <h3>{item.role}</h3>
                          <span className="period-pill">{item.period}</span>
                        </div>
                        <ul className="bullet-list">
                          {item.points.map((pt) => (
                            <li key={pt}>{pt}</li>
                          ))}
                        </ul>
                      </article>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Contact — Warm Cream */}
          <section id="contact" className="section-band section-band--cream">
            <div className="home-section home-container">
              <div className="contact-layout" data-jelly data-jelly-weight="0.78">
                <div className="contact-copy">
                  <span className="section-eyebrow">GET IN TOUCH</span>
                  <StrokeRevealHeading>
                    Open to ML, Data Science &amp; Full-Stack AI opportunities.
                  </StrokeRevealHeading>
                  <p className="contact-desc">
                    Reach out for internships, collaborative AI builds, hackathon teams, or
                    technical discussions.
                  </p>

                  <div className="contact-details-list">
                    <div className="email-copy-box">
                      <Mail size={16} aria-hidden="true" />
                      <span>{PROFILE.email}</span>
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        className="copy-btn"
                        data-magnetic
                      >
                        {copiedEmail ? (
                          <>
                            <Check size={14} aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy size={14} aria-hidden="true" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="contact-meta-links">
                      <a href={`tel:${PROFILE.phone}`} className="contact-chip">
                        <Phone size={14} aria-hidden="true" />
                        <span>{PROFILE.phone}</span>
                      </a>
                      <a
                        href={PROFILE.linkedinUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="contact-chip"
                      >
                        <Linkedin size={14} aria-hidden="true" />
                        <span>{PROFILE.linkedinLabel}</span>
                      </a>
                      <a
                        href={PROFILE.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="contact-chip"
                      >
                        <Github size={14} aria-hidden="true" />
                        <span>{PROFILE.githubLabel}</span>
                      </a>
                    </div>
                  </div>
                </div>

                <div className="contact-form-wrap">
                  {submitted ? (
                    <div className="form-success" role="status">
                      <div className="form-success__icon">
                        <Check size={20} />
                      </div>
                      <h3>Message Prepared</h3>
                      <p>
                        Thanks, {formState.name}. You can also reach me directly at{' '}
                        <strong>{PROFILE.email}</strong>.
                      </p>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => {
                          setSubmitted(false);
                          setFormState({ name: '', email: '', message: '' });
                        }}
                      >
                        Send Another Note
                      </button>
                    </div>
                  ) : (
                    <form className="contact-form" onSubmit={handleSubmit}>
                      <div className="form-row">
                        <label>
                          <span>Your Name</span>
                          <input
                            type="text"
                            required
                            placeholder="Your name"
                            value={formState.name}
                            onChange={(e) =>
                              setFormState((s) => ({ ...s, name: e.target.value }))
                            }
                          />
                        </label>
                        <label>
                          <span>Email Address</span>
                          <input
                            type="email"
                            required
                            placeholder="you@example.com"
                            value={formState.email}
                            onChange={(e) =>
                              setFormState((s) => ({ ...s, email: e.target.value }))
                            }
                          />
                        </label>
                      </div>

                      <label>
                        <span>Message</span>
                        <textarea
                          rows={4}
                          placeholder="Write a note about an internship, AI project, or collaboration..."
                          value={formState.message}
                          onChange={(e) =>
                            setFormState((s) => ({ ...s, message: e.target.value }))
                          }
                        />
                      </label>

                      <button type="submit" className="btn-primary btn-full" data-magnetic>
                        <span>Send Message</span>
                        <ArrowUpRight size={16} aria-hidden="true" />
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </section>
        </main>

        <footer className="home-footer home-container">
          <span>© 2026 {PROFILE.name} · {PROFILE.location}</span>
          <button
            type="button"
            className="footer-replay"
            data-magnetic
            onClick={onReplayIntro}
          >
            Replay “PORTFOLIO” O-Portal
          </button>
        </footer>
      </div>

      {/* Project Detail Modal with Cinematic Entrance */}
      {selectedProject && (
        <div
          className="case-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedProject(null);
          }}
        >
          <div className="case-modal">
            <div
              className="case-modal__hero"
              style={{ background: selectedProject.gradient }}
            >
              <button
                ref={closeBtnRef}
                type="button"
                className="case-modal__close"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
              >
                <X size={18} />
              </button>
              <span className="case-modal__index">
                {selectedProject.index} — {selectedProject.tag}
              </span>
              <h3 id="case-modal-title">{selectedProject.title}</h3>
            </div>

            <div className="case-modal__content">
              <p className="case-modal__lead">{selectedProject.summary}</p>
              <p className="case-modal__body">{selectedProject.details}</p>

              <div className="case-modal__meta-grid">
                <div>
                  <span className="meta-heading">Key Highlights</span>
                  <ul>
                    {selectedProject.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <span className="meta-heading">Technologies</span>
                  <ul>
                    {selectedProject.stack.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
