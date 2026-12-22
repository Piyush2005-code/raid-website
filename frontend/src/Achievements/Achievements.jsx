import React, { useState } from 'react';
import Modal from '../Projects/Proj-widgets/Modal';
import PageHeader from '../components/PageHeader';
import { AchievementsData } from '../data/AchievementsData';

export default function Achievements() {
  const [selected, setSelected] = useState(null);

  return (
    <div className="pb-32">
      <PageHeader title="Achievements">
        Medals, awards and milestones from the Realm of AI and Data.
      </PageHeader>

      <ul className="wrap grid gap-5">
        {AchievementsData.map((achievement) => (
          <li key={achievement.id} className="panel panel-live group grid md:grid-cols-[2fr_3fr]" style={{ '--cut': '34px' }}>
            <div className="cut-img relative m-1.5 min-h-[15rem] md:min-h-[21rem] overflow-hidden" style={{ '--cut': '32px' }}>
              <img
                src={achievement.Image}
                alt=""
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
            </div>
            <div className="flex flex-col p-6 sm:p-10">
              <p className="font-head text-lg font-semibold text-sand">{achievement.category}, {achievement.date}</p>
              <h2 className="mt-3 text-3xl sm:text-4xl">{achievement.name}</h2>
              <p className="mt-4 line-clamp-3 max-w-2xl text-mist">{achievement.description}</p>
              <button
                type="button"
                onClick={() => setSelected(achievement)}
                aria-label={`Details: ${achievement.name}`}
                className="mt-6 self-start font-head font-semibold text-core after:absolute after:inset-0 after:content-['']"
              >
                Details
              </button>
            </div>
          </li>
        ))}
      </ul>

      <Modal item={selected} onClose={() => setSelected(null)} linkLabel="Read more" />
    </div>
  );
}
