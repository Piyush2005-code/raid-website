import React, { useState } from "react";
import { FiArrowRight } from "react-icons/fi";
import { Link } from "react-router-dom";
import ProjectData from "../../Projects/ProjectData.js";
import ProjectCard from "../../Projects/Proj-widgets/ProjectCards";
import Modal from "../../Projects/Proj-widgets/Modal";

export const FeaturedProjects = () => {
  const [selected, setSelected] = useState(null);

  return (
    <section className="wrap py-20">
      <div className="mb-12 flex items-start justify-between gap-8">
        <div data-quiet>
          <h2 className="title-lg">Built by members</h2>
          <p className="lede mt-5">Real problems, guided by seniors and built in a single season.</p>
          <Link to="/projects" className="btn btn-quiet mt-8">
            All projects <FiArrowRight aria-hidden="true" />
          </Link>
        </div>
        <span data-spark className="dock mt-2 hidden sm:mr-[6vw] sm:block" />
      </div>
      <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {ProjectData.slice(0, 3).map((project, i) => (
          <ProjectCard key={project.id} project={project} onOpen={() => setSelected(project)} className={i === 2 ? "md:max-xl:hidden" : ""} />
        ))}
      </ul>
      <Modal item={selected} onClose={() => setSelected(null)} linkLabel="View source code" />
    </section>
  );
};
