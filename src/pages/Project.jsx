import { useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'

// Projects without an entry here show the placeholder page.
// headerClass is the banner's colours and linkClass the matching link colours; videos are optional.
const projectDetails = {
  'crochet-tools': {
    title: 'Crochet Tools',
    headerClass: 'from-lime-200 to-green-300',
    linkClass: 'text-green-900 hover:text-green-700',
    links: [{ label: 'GitHub Repository', href: 'https://github.com/Jayvrma/Crocheting-tools' }],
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
  'spacebar-skipper': {
    title: 'Spacebar Skipper',
    headerClass: 'from-sky-300 to-blue-300',
    linkClass: 'text-blue-900 hover:text-blue-700',
    links: [{ label: 'Browser demo & source code', href: 'https://hihiheyhello.itch.io/spacebar-skipper-demo' }],
    sections: [
      {
        heading: 'What does this project do & why does it exist?',
        text: 'Spacebar Skipper is a 2D educational typing game designed for children within the age range of 8-12. It transforms the act of typing from a mundane and repetitive act to an engaging and vibrant video game. The player assumes the role of a penguin named Skipper who must reach the top of a series of ledges by correctly typing words shown above each ledge. Some ledges contain hostile entities that the player must defeat. This game has two modes, Story mode and Arcade mode. Story Mode is a 25 level campaign where the words above each ledge will get longer and the ledges will break faster along with the music speeding up as the player progresses. Arcade Mode is an endless survival style gamemode that challenges the player to compete for a spot on a leaderboard against their fellow players. Each mode uses lives, a rising avalanche, power ups, and immediate visual feedback. Story Mode has a coin feature where the player has the option of choosing ledges with hostile entities that require two words to spell that are both longer in length too. It acts as an incentive for the player to challenge themself in order to obtain coins upon the defeat of the entity. These coins may be spent in the item shop, where they are able to purchase cosmetic items to customize their character. These features encourage players to improve both their speed and accuracy. Both modes hold different objectives, but both aid the player in improving their typing speed and accuracy while allowing the user to freely choose their preferred mode of gameplay.',
      },
      {
        heading: 'My role',
        text: 'I created this game in a team with five other developers for my CS2212 course. This course focused on the planning and design elements of the project. I worked on documentation for many of the planning steps, and specifically charted out the UI in UML charts. I then programmed the interface and the cosmetic system. Adding loot boxes with custom animations, and weighted rarities. I also performed system and interface testing for the system.',
      },
      {
        heading: 'Technical decisions',
        text: 'A unique feature I added to the game was a loot box system. Each of the loot boxes contains three unique skins, and each has a different purchase value for how unique the skins are. I also added a custom confetti animation when opening the loot boxes to make the user feel rewarded.',
      },
      {
        heading: 'Results',
        text: 'Obtained a 95% overall in the game. I deepened my bond with my group members and learned how to deal with pressure in a group setting. I learned the importance of planning and setting a defined scope for a project, and how to divide work to reduce time taken on the critical path. This project also reinforced my belief in my creative abilities as I came up with the concept and aesthetic base for the game.',
      },
    ],
  },
  'letterboxd-breakdown': {
    title: 'Letterboxd Data Breakdown',
    headerClass: 'from-slate-300 to-slate-400',
    linkClass: 'text-slate-900 hover:text-slate-700',
    links: [
      { label: 'GitHub Repository', href: 'https://github.com/Jayvrma/Letterboxd-data-breakdown' },
      { label: 'Try it', href: 'https://letterboxdbreakdown.streamlit.app/' },
    ],
    sections: [
      {
        heading: 'What does this project do & why does it exist?',
        text: "Letterboxd Data Breakdown is a Python program hosted on Streamlit, that takes the user's export data from Letterboxd and charts it. The program charts the number of movies users watched by the decade they released them, the rating distribution, the number of movies watched each year, and the number of movies watched each month.",
      },
      {
        heading: 'My role',
        text: 'I created this program alone. I use Streamlit to host the program, which I wrote in Python. In order to get movie posters as the program needs, I used the TMDB API.',
      },
      {
        heading: 'Technical decisions',
        text: 'In order to add depth to this project, I implemented a game feature inspired by “Spotify Wrapped”. In this game, the program presents the user with one of their reviews or scores for a movie and prompts them to choose from three options. TMDB generates the movie posters in this game.',
      },
      {
        heading: 'Results',
        text: 'I have tested this program with my data and with the data of 25 students on campus. They provided important feedback for my movies per year category as it had display errors when the user had been on Letterboxd for longer than three years. The game got very positive feedback as the students enjoyed the challenge it provided.',
      },
    ],
    videos: [
      { src: '/Portfolio-Website/Demos/LDB1.mp4', label: 'Explore charts of your movie history.' },
      { src: '/Portfolio-Website/Demos/LDB2.mp4', label: 'Guess which movie matches your rating or review.' },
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
  const linkClass = `inline-flex items-center gap-1.5 font-medium ${project.linkClass}`
  const headingClass = 'mb-2 text-xl font-semibold text-[var(--text-h)]'

  return (
    <div className="w-full max-w-3xl text-left">
      {/* Full-width banner; the negative margin cancels the page's top padding so it touches the top edge */}
      <header className={`relative left-1/2 -mt-12 w-screen -translate-x-1/2 bg-linear-to-r px-5 pt-10 pb-8 ${project.headerClass}`}>
        <div className="mx-auto max-w-3xl">
          <h1 className="leading-tight">{project.title}</h1>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {project.links.map(({ label, href }) => (
              <a key={href} href={href} target="_blank" rel="noreferrer" className={linkClass}><LinkIcon />{label}</a>
            ))}
            {project.videos && <a href="#demo" onClick={scrollToDemo} className={linkClass}><LinkIcon />Demo</a>}
          </div>
        </div>
      </header>

      {project.sections.map(({ heading, text }) => (
        <section key={heading} className="mt-8">
          <h2 className={`${headingClass} text-scrim`}>{heading}</h2>
          <p className="text-scrim">{text}</p>
        </section>
      ))}

      {project.videos && (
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
      )}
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
