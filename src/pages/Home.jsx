import { useState } from 'react'
import { Link } from 'react-router-dom'

const projects = [
  { slug: 'crochet-tools', name: 'Crochet tools', image: '/Portfolio-Website/crochetToolsImage.png', demo: '/Portfolio-Website/Demos/crochetToolDemo.mp4' },
  { slug: 'spacebar-skipper', name: 'Spacebar Skipper', image: '/Portfolio-Website/spaceBarSkipperImage.png', demo: '/Portfolio-Website/Demos/SkippersSpaceBarDemo.mp4' },
  { slug: 'letterboxd-breakdown', name: 'Letterboxd Breakdown', image: '/Portfolio-Website/letterBoxdBreakDownImage.png', demo: '/Portfolio-Website/Demos/letterBoxdToolDemo.mp4' },
  { slug: 'portfolio-website', name: 'Portfolio Website', image: '/Portfolio-Website/portfolioWebsite.png', demo: '/Portfolio-Website/Demos/portfolioDemoVideo.mp4' },
  { slug: 'open-budgeter', name: 'Open Budgeter', image: '/Portfolio-Website/openBudgeterImage.png' },
  { slug: 'secure-password-generator', name: 'Secure Password Generator', image: '/Portfolio-Website/securePasswordGeneratorImage.png', demo: '/Portfolio-Website/Demos/securePasswordDemoVideo.mp4' },
]

function ProjectCard({ project, buttonClass, imageClass, labelClass, labelShownClass, labelHiddenClass }) {
  const [isHovered, setIsHovered] = useState(false)
  const [demoLoaded, setDemoLoaded] = useState(false)

  const demoClass = `${imageClass} absolute inset-0 transition-opacity duration-200`

  const startDemo = () => setIsHovered(true)
  const stopDemo = () => {
    setIsHovered(false)
    setDemoLoaded(false)
  }

  return (
    <Link
      data-particle-obstacle
      to={`/projects/${project.slug}`}
      className={`${buttonClass} ${isHovered ? 'z-10 border-blue-500' : 'border-transparent'}`}
      onMouseEnter={startDemo}
      onMouseLeave={stopDemo}
      onFocus={startDemo}
      onBlur={stopDemo}
    >
      <img src={project.image} alt={project.name} className={imageClass} />
      {/* Demo GIF is only mounted while hovered, so it loads lazily and restarts on each hover */}
      {project.demo && isHovered && (
        /\.(mp4|webm)$/i.test(project.demo) ? (
          <video
            src={project.demo}
            aria-hidden="true"
            autoPlay
            muted
            loop
            playsInline
            onLoadedData={() => setDemoLoaded(true)}
            className={`${demoClass} ${demoLoaded ? 'opacity-100' : 'opacity-0'}`}
          />
        ) : (
          <img
            src={project.demo}
            alt=""
            aria-hidden="true"
            onLoad={() => setDemoLoaded(true)}
            className={`${demoClass} ${demoLoaded ? 'opacity-100' : 'opacity-0'}`}
          />
        )
      )}
      {/* Shown from the same state as the demo, because CSS hover styles are off on some touchscreen devices */}
      <span className={`${labelClass} ${isHovered ? labelShownClass : labelHiddenClass}`}>{project.name}</span>
    </Link>
  )
}

function Home() {
  const buttonClass = "group relative block bg-sky-500 border-6 rounded-3xl w-full h-28 sm:h-36 md:h-[min(9rem,calc((100svh-15rem)/2))]"
  const imageClass = "w-full h-full object-cover object-center lg:object-left-top rounded-[1.125rem]"
  const labelClass = "absolute -left-3 -right-3 top-[calc(100%+14px)] flex justify-center py-2 sm:py-3 text-sm sm:text-base bg-white text-[var(--text-h)] font-medium rounded-xl border-2 border-black pointer-events-none transition-[clip-path,opacity,translate] ease-[cubic-bezier(0.22,1,0.36,1)]"
  const labelShownClass = "z-10 opacity-100 translate-y-0 [clip-path:inset(0_0_0%_0)] duration-500"
  const labelHiddenClass = "opacity-0 -translate-y-1.5 [clip-path:inset(0_0_100%_0)] duration-200"

  return (
    <>
    <div className="grow flex flex-col justify-center px-4 pt-6 pb-24">
      <div className="grid grid-cols-3 gap-2">
        {projects.map((project) => (
          <ProjectCard
            key={project.slug}
            project={project}
            buttonClass={buttonClass}
            imageClass={imageClass}
            labelClass={labelClass}
            labelShownClass={labelShownClass}
            labelHiddenClass={labelHiddenClass}
          />
        ))}
      </div>
    </div>

    </>
  )
}

export default Home
