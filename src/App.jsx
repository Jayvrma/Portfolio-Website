import { Routes, Route, NavLink, useLocation } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Contact from './pages/Contact.jsx'
import Project from './pages/Project.jsx'
import ParticleBackground from './ParticleBackground.jsx'
import WaveBackground from './WaveBackground.jsx'

function App() {
  const { pathname } = useLocation()
  const showNav = !pathname.startsWith('/projects/')

  return (
    <>
      {/* Dots bounce around the project grid on the home page; every other page gets the waves */}
      {pathname === '/' ? <ParticleBackground /> : <WaveBackground />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/projects/:slug" element={<Project />} />
      </Routes>

      {showNav && (
      <nav
        data-particle-obstacle
        className="relative left-1/2 w-screen -translate-x-1/2 h-28 bg-gray-200"
        style={{
          clipPath:
            'polygon(0 0, 30% 0, 42% 45%, 62% 45%, 74% 0, 100% 0, 100% 100%, 0 100%)',
        }}
      >
        <div className="mx-auto flex h-full max-w-[100vw] items-end justify-center gap-6 pb-5">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              isActive ? 'text-[var(--accent)]' : 'text-[var(--text)]'
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/contact"
            className={({ isActive }) =>
              isActive ? 'text-[var(--accent)]' : 'text-[var(--text)]'
            }
          >
            Contact
          </NavLink>
        </div>
      </nav>
      )}
    </>
  )
}

export default App
