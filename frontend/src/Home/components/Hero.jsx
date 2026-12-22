import React from "react";
import { FiArrowRight } from "react-icons/fi";
import { Link } from "react-router-dom";
import Wordmark from "../../spark/Wordmark";

const Hero = () => (
  <section className="wrap grid min-h-[100svh] items-end gap-x-10 gap-y-10 pb-14 pt-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:pb-20">
    <div data-quiet className="relative z-10 order-2 lg:order-1">
      <h1 className="text-[clamp(2.9rem,6vw,5.75rem)] leading-[0.92]">
        Realm of AI <br className="hidden sm:block" />and Data
      </h1>
      <p className="lede mt-7">
        The AI society of IIT Jodhpur. We build intelligent systems, publish research and
        grow the next generation of AI engineers.
      </p>
      <div className="mt-9 flex flex-wrap gap-4">
        <Link to="/projects" className="btn">
          Explore projects <FiArrowRight aria-hidden="true" />
        </Link>
        <Link to="/teams" className="btn btn-quiet">Meet the team</Link>
      </div>
    </div>
    <Wordmark className="order-1 mx-auto max-w-[min(100%,78svh)] lg:order-2 lg:mr-0 lg:max-w-[min(100%,98svh)]" />
  </section>
);

export default Hero;
