import { useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'

// Projects without an entry here show the placeholder page
const projectDetails = {
  'crochet-tools': {
    title: 'Crochet Tools',
    github: 'https://github.com/Jayvrma/Crocheting-tools',
    sections: [
      {
        heading: 'What does this project do & why does it exist?',
        text: 'This project parses data from crochet pattern PDFs, and structures that data. The program places this structured data into a visual interface. This allows each round of the pattern to be tracked. Progress gets saved locally so that the user can open it up in a later crochet session. This exists to reduce irregular/missed rows and to organize crochet patterns.',
      },
      {
        heading: 'My role',
        text: 'I created this application, with support from artificial intelligence for the interface. First, designing the UI in Figma and programming the regex parsing system in Python. The application itself runs using Electron.',
      },
      {
        heading: 'Technical decisions',
        text: "I added a Day/Night button to toggle the UI background from white to black. I added this feature after getting feedback from fiber artists. Instead of solely relying on the program's parsing algorithm, the user can manually check and fix the information with PDF visibility.",
      },
      {
        heading: 'Results',
        text: 'Tested by 15 fiber artists on 20 patterns. After implementing feedback, the app itself performs excellently with few bugs. However, the parsing system occasionally misses certain info boxes, but it always picks up rounds. I have used it on many crochet projects already, and it has made my work significantly more consistent.',
      },
    ],
    videos: [
      { src: '/Portfolio-Website/Demos/CT1.mp4', label: 'Download the app from GitHub.' },
      { src: '/Portfolio-Website/Demos/CT2.mp4', label: 'Upload a crochet pattern PDF.' },
      { src: '/Portfolio-Website/Demos/CT3.mp4', label: 'Track your progress row by row.' },
      { src: '/Portfolio-Website/Demos/CT4.mp4', label: 'Switch between day and night mode.' },
    ],
  },
}

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function scrollToDemo(e) {
  e.preventDefault()
  document.getElementById('demo').scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
}

function LinkIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-4 w-4">
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  )
}

function ProjectDetails({ project }) {
  // Demos loop silently like GIFs, except for visitors who ask for less motion: they get a play button
  const reduceMotion = prefersReducedMotion()
  const linkClass = 'inline-flex items-center gap-1.5 font-medium text-blue-900 hover:text-blue-700'
  const headingClass = 'mb-2 text-xl font-semibold text-[var(--text-h)]'

  return (
    <div className="w-full max-w-3xl text-left">
      {/* Full-width banner; the negative margin cancels the page's top padding so it touches the top edge */}
      <header className="relative left-1/2 -mt-12 w-screen -translate-x-1/2 bg-linear-to-r from-sky-300 to-blue-300 px-5 pt-10 pb-8">
        <div className="mx-auto max-w-3xl">
          <h1>{project.title}</h1>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <a href={project.github} target="_blank" rel="noreferrer" className={linkClass}><LinkIcon />GitHub Repository</a>
            <a href="#demo" onClick={scrollToDemo} className={linkClass}><LinkIcon />Demo</a>
          </div>
        </div>
      </header>

      {project.sections.map(({ heading, text }) => (
        <section key={heading} className="mt-8">
          <h2 className={`${headingClass} text-scrim`}>{heading}</h2>
          <p className="text-scrim">{text}</p>
        </section>
      ))}

      <section id="demo" className="mt-8 scroll-mt-6">
        <h2 className={headingClass}>Demo</h2>
        <div className="flex flex-col gap-10">
          {project.videos.map(({ src, label }) => (
            <figure key={src}>
              <video
                src={src}
                aria-label={label}
                autoPlay={!reduceMotion}
                controls={reduceMotion}
                muted
                loop
                playsInline
                preload="metadata"
                className="w-full rounded-xl border border-[var(--border)]"
              />
              <figcaption className="text-scrim mt-2 text-sm text-gray-500">{label}</figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  )
}

function Project() {
  const { slug } = useParams()
  const project = projectDetails[slug]

  // The browser keeps the previous page's scroll position when navigating, so start at the top
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [slug])

  return (
    <section className={`relative flex flex-col items-center flex-grow gap-6 px-5 py-12 text-center ${project ? '' : 'justify-center'}`}>
      <Link
        to="/"
        aria-label="Back to home"
        className="absolute top-4 left-4 z-10 flex h-10 w-10 items-center justify-center rounded-full text-[var(--text-h)] hover:bg-black/10"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
      </Link>
      {project ? (
        <ProjectDetails project={project} />
      ) : (
        <>
          <h1 className="text-[var(--text-h)]">{slug}</h1>
          <p className="text-[var(--text)]">This page is a placeholder. Project details coming soon.</p>
        </>
      )}
    </section>
  )
}

export default Project
