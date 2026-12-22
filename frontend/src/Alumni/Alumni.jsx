import React from "react";
import Data from "./AlumniData.js";
import PageHeader from "../components/PageHeader";
import PersonCard from "../components/PersonCard";

function Alumni() {
  return (
    <div className="pb-32">
      <PageHeader title="Our alumni">
        They pioneered RAID, the AI society of IIT Jodhpur, and their leadership still shapes what we do.
      </PageHeader>
      <section className="wrap">
        <h2 className="mb-8 text-3xl sm:text-4xl">Pioneers of RAID</h2>
        <ul className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 sm:gap-6 md:grid-cols-3 xl:grid-cols-4">
          {Data.map((person) => <PersonCard key={person.id} person={person} />)}
        </ul>
      </section>
    </div>
  );
}

export default Alumni;
