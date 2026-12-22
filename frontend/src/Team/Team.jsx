import React from "react";
import Data from "./CoordinatorData.js";
import CoreData from "./CoreMemberData.js";
import mentorData from "./MentorsData.js";
import FacultyAdvisorsData from "./FacultyAdvisorsData.js";
import PageHeader from "../components/PageHeader";
import PersonCard from "../components/PersonCard";

const groups = [
  { title: "Coordinators", people: Data, large: true },
  { title: "Core members", people: CoreData },
  { title: "Mentors", people: mentorData },
  { title: "Faculty advisors", people: FacultyAdvisorsData, large: true },
];

function Team() {
  return (
    <div className="pb-32">
      <PageHeader title="Our team">
        The students, mentors and faculty who keep RAID running.
      </PageHeader>

      {groups.filter(({ people }) => people.length > 0).map(({ title, people, large }) => (
        <section key={title} className="wrap mb-24">
          <h2 className="mb-8 text-3xl sm:text-4xl">{title}</h2>
          <ul className={`grid gap-4 sm:gap-6 ${large ? "sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-1 min-[480px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4"}`}>
            {people.map((person) => (
              <PersonCard key={person.id} person={person} large={large} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export default Team;
