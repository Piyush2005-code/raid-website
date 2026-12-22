import React from "react";
import Hero from "./components/Hero";
import { About } from "./components/About";
import { BouncyCardsFeatures } from "./components/Resources";
import { SwipeCarousel } from "./components/Carousal";

function Home2() {
  return (
    <>
      <Hero />
      <About />
      <SwipeCarousel />
      <BouncyCardsFeatures />
    </>
  );
}

export default Home2;
