import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Check, CodeXml, Copy, Download, Link, Mail, MapPin, X } from 'lucide-react'
import { gates } from './world/layout'
import profilePic from './assets/profile.jpeg'
import resume from './assets/CSResume.pdf'

const projects = [
  {
    title: 'Greenlab AI Cell Detection',
    type: 'Computer vision',
    year: '2026',
    description:
      'A lab tool that helps researchers detect and analyze cell colonies in microscope images. I built the workflow from model predictions to the interface researchers use.',
    stack: ['Python', 'Roboflow', 'YOLO'],
    url: 'https://github.com/masonmemelord/Greenlab',
    action: 'GitHub',
  },
  {
    title: 'Proxify LLC',
    type: 'Infrastructure',
    year: '2026',
    description:
      'A proxy platform that automates network setup, routes requests, and rotates IP addresses across distributed nodes.',
    stack: ['Python', 'Tailscale', '3proxy'],
    url: 'https://proxifyllc.com',
    action: 'Website',
  },
  {
    title: 'ResearchBridge',
    type: 'Research discovery',
    year: '2026',
    description:
      'An AI-assisted platform that matches students at Tulane with faculty research opportunities based on interests, skills, and academic fit.',
    stack: ['Next.js', 'Python', 'Supabase'],
    url: 'https://github.com/masonmemelord/ResearchBridge',
    action: 'GitHub',
  },
]

function Projects() {
  return (
    <ol className="projects">
      {projects.map((project, i) => (
        <li key={project.title}>
          <div className="metadata">
            0{i + 1} / {project.type} · {project.year}
          </div>
          <h3>
            <a href={project.url} target="_blank" rel="noreferrer">
              {project.title}
              <ArrowUpRight aria-label={project.action} size={22} />
            </a>
          </h3>
          <p>{project.description}</p>
          <ul aria-label="Tools">
            {project.stack.map((tech) => (
              <li key={tech}>{tech}</li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  )
}

function Profile() {
  return (
    <div className="profile">
      <div className="portrait">
        <img src={profilePic} alt="Mason Mitchell working on a laptop" />
      </div>
      <div>
        <h3>Hi, I’m Mason Mitchell!</h3>
        <p>
          I study computer science with a minor in IT at Tulane University. I grew up in the Los Angeles area
          and started programming with The Hidden Genius Project in 2020.
        </p>
        <p>
          I’m interested in new technology, global economics, and martial arts. If you’d like to talk about
          something I’m building, get in touch!
        </p>
        <p className="location">
          <MapPin size={18} />
          Los Angeles, CA / New Orleans, LA
        </p>
        <a className="download" href={resume} download="Mason_Mitchell_Resume.pdf">
          <Download size={18} /> Download résumé
        </a>
      </div>
    </div>
  )
}

const email = 'mmitchell7@tulane.edu'

function Contact() {
  const [status, setStatus] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      setStatus('Email address copied')
    } catch {
      setStatus('Select the address to copy it manually.')
    }
  }
  return (
    <div className="contacts">
      <p>Interested in a project or just want to say hi? You can reach me here.</p>
      <div>
        <a href={`mailto:${email}`}>
          <Mail />
          {email}
        </a>
        <button type="button" onClick={copy} aria-label="Copy email address">
          {status === 'Email address copied' ? <Check /> : <Copy />}
        </button>
      </div>
      <a href="https://www.linkedin.com/in/mason-mitchell-355510309/" target="_blank" rel="noreferrer">
        <Link /> LinkedIn <ArrowUpRight />
      </a>
      <a href="https://github.com/masonmemelord" target="_blank" rel="noreferrer">
        <CodeXml /> GitHub <ArrowUpRight />
      </a>
      <span role="status">{status}</span>
    </div>
  )
}

function Skills() {
  return (
    <ul className="projects skills-list">
      {[
        ['Languages', 'Python', 'C/C++', 'Swift', 'Java', 'TypeScript', 'JavaScript', 'SQL', 'HTML/CSS'],
        ['Frameworks', 'React', 'Next.js', 'SwiftUI', 'Node.js'],
        [
          'Computer vision',
          'YOLOv8',
          'Roboflow',
          'Image segmentation',
          'Image preprocessing',
          'Data augmentation',
        ],
        [
          'Tools & infrastructure',
          'Linux',
          'Git',
          'Supabase',
          'Firebase',
          'Railway',
          'Cloudflare',
          'Tailscale',
          '3proxy',
        ],
      ].map(([name, ...tools]) => (
        <li key={name}>
          <h3>{name}</h3>
          <ul>
            {tools.map((tool) => (
              <li key={tool}>{tool}</li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  )
}

function Experience() {
  return (
    <ol className="projects">
      <li>
        <div className="metadata">Sep 2026 – Present</div>
        <h3>AI Tech Fellow</h3>
        <p>
          At Tulane’s Lepage Center for Entrepreneurship, I help student founders plan software, explore ways
          to use AI, and prepare pitches.
        </p>
      </li>
      <li>
        <div className="metadata">Mar 2026 – Present</div>
        <h3>Undergraduate Researcher</h3>
        <p>
          I work with Tulane’s Biomedical Engineering team on computer vision tools for identifying and
          measuring cells in microscope images.
        </p>
      </li>
      <li>
        <div className="metadata">Mar 2022 – Present</div>
        <h3>Senior Youth Educator &amp; International Program Ambassador</h3>
        <p>
          I’ve taught programming workshops for more than 100 students with The Hidden Genius Project and
          represented the organization at London Black Tech Fest in 2024.
        </p>
      </li>
    </ol>
  )
}

function Resume() {
  return (
    <div className="degree">
      <div className="metadata">Tulane University · Expected May 2028</div>
      <h3>Computer Science &amp; Information Technology</h3>
      <p>
        My coursework includes data structures and algorithms, systems and networks, linear algebra, data
        science, and discrete mathematics.
      </p>
      <a href={resume} className="download" target="_blank" rel="noreferrer">
        <ArrowUpRight size={20} />
        View résumé (PDF)
      </a>
      <a href={resume} className="download" download="Mason_Mitchell_Resume.pdf">
        <Download size={18} />
        Download résumé
      </a>
    </div>
  )
}

const sections = {
  profile: Profile,
  work: Projects,
  contact: Contact,
  skills: Skills,
  experience: Experience,
  cv: Resume,
}

export function Portfolio({ index, close }: { index: number; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const gate = gates[index]
  const Section = sections[gate.id]
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby="panel-title"
      className={`panel ${gate.id}`}
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      onClick={(event) => {
        if (event.target === ref.current) close()
      }}
    >
      <div className="panel-content">
        <header>
          <h2 id="panel-title">{gate.name}</h2>
          <button className="hud-control" type="button" onClick={close} aria-label="Return to portals">
            <X />
          </button>
        </header>
        <div className="panel-scroll">
          <Section />
        </div>
      </div>
    </dialog>
  )
}
