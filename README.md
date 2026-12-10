# Balaji A — Professional Portfolio

Welcome to my professional portfolio!

This project is designed to present my technical skills, professional experience, academic journey, projects, achievements, and interests through an interactive and visually immersive experience.

Rather than following a conventional portfolio layout, the website introduces a cinematic typography-based entrance animation, followed by an editorial-inspired portfolio interface.

The application combines React, Framer Motion, Canvas API, and custom animation logic to create an engaging browsing experience.

**Live Website:**
[https://balajis-professionalportfolio.vercel.app/](https://balajis-professionalportfolio.vercel.app/)

---

## Features

### 1. Cinematic Typography Portal

- Interactive text-mask introduction.
- Animated typography-based portal.
- Automatically transitions into the main portfolio.
- Canvas-powered ambient background.
- Animated visual effects and smooth transitions.

### 2. Interactive Portfolio Interface

- Dedicated sections for About, Experience, Education, Skills, Projects, Achievements, and Contact.
- Animated navigation.
- Responsive layouts.
- Smooth section transitions.

### 3. Advanced Scrolling Experience

- Custom jelly-scroll animation.
- Elastic overscroll physics.
- Spring-based motion effects.
- Scroll velocity-based visual effects.
- Parallax interactions.

### 4. Interactive Visual Effects

- Custom magnetic cursor for desktop devices.
- Particle-based portrait interactions.
- Animated text morphing.
- Stroke-reveal section headings.
- Interactive project cards with 3D tilt effects.
- Cursor-following spotlight effects.

### 5. Project Showcase

- Interactive horizontal project gallery.
- Drag-to-scroll functionality.
- Navigation controls.
- Individual project details.
- Technology stack presentation.

### 6. Professional Information

- Personal introduction.
- Educational background.
- Professional experience.
- Technical skills.
- Projects and achievements.
- Resume access.
- Contact information and social profiles.

---

## Technology Stack

| Technology            | Purpose                                   |
| --------------------- | ----------------------------------------- |
| React 19              | Component-based frontend development      |
| JavaScript (ES6+)     | Application logic                         |
| Vite 6                | Development server and build tool         |
| Framer Motion         | UI animations and transitions             |
| Lucide React          | Icon library                              |
| HTML5                 | Application structure                     |
| CSS3                  | Styling, layouts and visual effects       |
| Canvas API            | Particle effects and animated backgrounds |
| RequestAnimationFrame | Smooth animation rendering                |
| Vercel                | Deployment and hosting                    |

### Design System

The portfolio follows an Italian editorial-inspired visual theme.

**Color Palette:**

| Color    | Hex Code  | Usage                |
| -------- | --------- | -------------------- |
| Cream    | `#F5F0E8` | Primary background   |
| Beige    | `#EAE0D2` | Secondary background |
| Ivory    | `#FAF8F3` | Card surfaces        |
| Tan      | `#B89B7A` | Accent color         |
| Espresso | `#302820` | Primary typography   |
| Gray     | `#82786D` | Secondary typography |
| Burgundy | `#713D45` | Highlight color      |

**Typography:**

- Cormorant Garamond
- Instrument Serif
- Plus Jakarta Sans

---

## Project Structure

```text
my-portfolio/
│
├── public/
│   └──                    # Public static assets
│
├── src/
│   │
│   ├── components/
│   │   ├── AmbientBackdropCanvas.jsx
│   │   ├── HorizontalProjectGallery.jsx
│   │   ├── MagneticCursor.jsx
│   │   ├── MorphingText.jsx
│   │   ├── ParticlePortrait.jsx
│   │   ├── PortfolioHome.jsx
│   │   └── TextMaskPortal.jsx
│   │
│   ├── data/
│   │   └── portfolioData.js
│   │
│   ├── hooks/
│   │   └── useJellyScroll.js
│   │
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
│
├── Profile.jpg
├── resume.pdf
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md
```

---

## Getting Started

Follow these instructions to run the project locally.

### Prerequisites

Make sure you have installed:

- Node.js (LTS version recommended)
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/official-balajiworks/my-portfolio.git
```

### 2. Navigate to the Project

```bash
cd my-portfolio
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Development Server

```bash
npm run dev
```

The application will be available at:

```text
http://localhost:5173
```

### 5. Build for Production

```bash
npm run build
```

### 6. Preview Production Build

```bash
npm run preview
```

---

## Customization

The portfolio content is centrally managed through:

```text
src/data/portfolioData.js
```

You can update the following information:

- Personal profile
- Professional summary
- Education
- Work experience
- Technical skills
- Projects
- Achievements
- Leadership experience
- Contact information
- Social media profiles

### Profile Assets

Replace the following files with your own:

```text
Profile.jpg
resume.pdf
```

The application imports these assets through the portfolio data module.

### Styling

Global styling and the visual design system are maintained in:

```text
src/index.css
```

You can customize colors, typography, layouts, transitions, and animation styles.

---

## Deployment

This project is deployed using Vercel.

To deploy your own version:

1. Push your project to GitHub.
2. Sign in to Vercel.
3. Import your GitHub repository.
4. Select Vite as the framework preset.
5. Configure the build settings.

**Build Command:**

```bash
npm run build
```

**Output Directory:**

```text
dist
```

Deploy the application and Vercel will generate a public URL.

---

## Performance and Accessibility

The implementation includes several techniques to improve the browsing experience:

- RequestAnimationFrame-based animation loops.
- Device pixel ratio handling for Canvas rendering.
- ResizeObserver for responsive visual elements.
- Conditional cursor effects for desktop devices.
- Reduced-motion preference detection in interactive animations.
- GPU-friendly CSS transforms.
- Responsive layouts for different screen sizes.

---

## About Me

**Balaji A**

B.Tech Artificial Intelligence and Data Science student at KPR Institute of Engineering and Technology, Coimbatore.

I'm interested in building intelligent applications and exploring the intersection of:

- Artificial Intelligence
- Machine Learning
- Deep Learning
- Data Science
- Full-Stack Development
- FinTech and Quantitative Technologies

I enjoy transforming ideas into practical applications through experimentation, problem-solving, and continuous learning.

---

## Connect With Me

\<p>
&#x20; \<a href="[https://github.com/official-balajiworks](https://github.com/official-balajiworks)">
&#x20;   \<img src="[https://img.shields.io/badge/GitHub-Follow-black?style=for-the-badge&logo=github](https://img.shields.io/badge/GitHub-Follow-black?style=for-the-badge\&logo=github)" alt="GitHub">
&#x20; \</a>
&#x20; \<a href="[https://www.linkedin.com/in/balaji-portfolio](https://www.linkedin.com/in/balaji-portfolio)">
&#x20;   \<img src="[https://img.shields.io/badge/LinkedIn-Connect-blue?style=for-the-badge&logo=linkedin](https://img.shields.io/badge/LinkedIn-Connect-blue?style=for-the-badge\&logo=linkedin)" alt="LinkedIn">
&#x20; \</a>
\</p>

**Email:** [official.balajiworks@gmail.com](mailto\:official.balajiworks@gmail.com)

**Portfolio:** [https://balajis-professionalportfolio.vercel.app/](https://balajis-professionalportfolio.vercel.app/)

---

\<p align="center">
&#x20; Designed and developed by \<strong>Balaji A\</strong>
&#x20; \<br>
&#x20; Building meaningful digital experiences through technology and creativity.
\</p>
