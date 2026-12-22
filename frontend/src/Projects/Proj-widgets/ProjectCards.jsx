import React from 'react';
import { VscGithubInverted } from 'react-icons/vsc';

function ProjectCard({ project, onOpen, className = "" }) {
  return (
    <li className={`panel panel-live group flex flex-col ${className}`} style={{ '--cut': '28px' }}>
      <div className="cut-img m-1.5 aspect-[16/10] overflow-hidden bg-[#0d1822]" style={{ '--cut': '26px' }}>
        <img
          src={project.Image}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
      </div>
      <div className="flex flex-1 flex-col p-6 pt-4">
        <h2 className="text-2xl [overflow-wrap:anywhere]">{project.name}</h2>
        <p className="mt-3 line-clamp-3 text-mist">{project.description}</p>
        <div className="mt-auto flex items-center justify-between pt-5">
          {/* The button covers the card, so a click anywhere opens the details. */}
          <button
            type="button"
            onClick={onOpen}
            aria-label={`Details: ${project.name}`}
            className="font-head font-semibold text-core after:absolute after:inset-0 after:content-['']"
          >
            Details
          </button>
          {project.Link && (
            <a
              href={project.Link}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Source code: ${project.name}`}
              className="relative z-10 grid h-11 w-11 place-items-center text-steel transition-colors hover:text-core"
            >
              <VscGithubInverted size={20} />
            </a>
          )}
        </div>
      </div>
    </li>
  );
}

export default ProjectCard;
