import React from "react";
import Hero from "./components/Hero";
import { TrainTheSpark } from "./components/TrainTheSpark";
import { FeaturedProjects } from "./components/FeaturedProjects";
import { About } from "./components/About";
import { BouncyCardsFeatures } from "./components/Resources";
import { SwipeCarousel } from "./components/Carousal";

function Home2() {
  return (
    <>
      <Hero />
      <TrainTheSpark />
      <About />
      <FeaturedProjects />
      <SwipeCarousel />
      <BouncyCardsFeatures />
    </>
  );
}

export default Home2;
