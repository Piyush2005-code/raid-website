import React from "react";
import Hero from "./components/Hero";
import { Route } from "./components/Route";
import { FeaturedProjects } from "./components/FeaturedProjects";
import { About } from "./components/About";
import { SwipeCarousel } from "./components/Carousal";

function Home2() {
  return (
    <>
      <Hero />
      <Route />
      <About />
      <FeaturedProjects />
      <SwipeCarousel />
    </>
  );
}

export default Home2;
