import { useState } from 'react'
import { Link } from 'react-router-dom'

const projects = [
  { slug: 'crochet-tools', name: 'Crochet tools', image: '/Portfolio-Website/crochetToolsImage.png', demo: '/Portfolio-Website/Demos/crochetToolDemo.mp4' },
  { slug: 'spacebar-skipper', name: 'Spacebar Skipper', image: '/Portfolio-Website/spaceBarSkipperImage.png', demo: '/Portfolio-Website/Demos/SkippersSpaceBarDemo.mp4' },
  { slug: 'letterboxd-breakdown', name: 'Letterboxd Breakdown', image: '/Portfolio-Website/letterBoxdBreakDownImage.png', demo: '/Portfolio-Website/Demos/letterBoxdToolDemo.mp4' },
  { slug: 'project4', name: 'Project4', image: '/Portfolio-Website/placeholder.svg' },
  { slug: 'project5', name: 'Project5', image: '/Portfolio-Website/placeholder.svg' },
  { slug: 'project6', name: 'Project6', image: '/Portfolio-Website/placeholder.svg' },
  { slug: 'project7', name: 'Project7', image: '/Portfolio-Website/placeholder.svg' },
  { slug: 'project8', name: 'Project8', image: '/Portfolio-Website/placeholder.svg' },
  { slug: 'project9', name: 'Project9', image: '/Portfolio-Website/placeholder.svg' },
]

function ProjectCard({ project, buttonClass, imageClass, labelClass }) {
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
      className={buttonClass}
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
      <span className={labelClass}>{project.name}</span>
    </Link>
  )
}

function Home() {
  const buttonClass = "group relative block bg-sky-500 border-6 border-transparent hover:border-blue-500 hover:z-10 rounded-3xl w-full h-28 sm:h-36 md:h-[min(9rem,calc((100svh-15.5rem)/3))]"
  const imageClass = "w-full h-full object-cover object-center lg:object-left-top rounded-[1.125rem]"
  const labelClass = "absolute -left-3 -right-3 top-[calc(100%+14px)] flex justify-center py-2 sm:py-3 text-sm sm:text-base bg-white text-[var(--text-h)] font-medium rounded-xl border-2 border-black opacity-0 -translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 [clip-path:inset(0_0_100%_0)] group-hover:[clip-path:inset(0_0_0%_0)] transition-[clip-path,opacity,translate] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:duration-500"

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
          />
        ))}
      </div>
    </div>

    </>
  )
}

export default Home
