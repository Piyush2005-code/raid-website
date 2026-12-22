import React, { useState } from 'react';
import Modal from './Proj-widgets/Modal';
import ProjectData from './ProjectData.js';
import ProjectCard from './Proj-widgets/ProjectCards';
import PageHeader from '../components/PageHeader';

const seasons = [...new Set(ProjectData.map((project) => project.status))];

const Project = () => {
  const [season, setSeason] = useState(seasons[0]);
  const [selected, setSelected] = useState(null);

  return (
    <div className="pb-32">
      <PageHeader title="Projects">
        What our members build across a season: research code, competition entries and tools for campus.
      </PageHeader>

      <div className="wrap">
        {seasons.length > 1 && (
          <div className="mb-10 flex flex-wrap gap-3" role="group" aria-label="Season">
            {seasons.map((name) => (
              <button key={name} type="button" className="btn btn-quiet" aria-pressed={season === name} onClick={() => setSeason(name)}>
                {name}
              </button>
            ))}
          </div>
        )}
        <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {ProjectData.filter((project) => project.status === season).map((project) => (
            <ProjectCard key={project.id} project={project} onOpen={() => setSelected(project)} />
          ))}
        </ul>
      </div>

      <Modal item={selected} onClose={() => setSelected(null)} linkLabel="View source code" />
    </div>
  );
};

export default Project;
