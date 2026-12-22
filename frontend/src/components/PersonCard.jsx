import React from 'react';
import { FiGithub, FiGlobe, FiInstagram, FiLinkedin, FiMail } from 'react-icons/fi';

const LINKS = [
  { key: 'email', label: 'Email', Icon: FiMail, href: (value) => `mailto:${value}` },
  { key: 'linkedin', label: 'LinkedIn', Icon: FiLinkedin },
  { key: 'instagram', label: 'Instagram', Icon: FiInstagram },
  { key: 'github', label: 'GitHub', Icon: FiGithub },
  { key: 'website', label: 'Website', Icon: FiGlobe },
];

/** One person: used for the team, mentors, faculty and alumni. */
export default function PersonCard({ person, large = false }) {
  const details = [person.title, person.job, person.batch, person.message].filter(Boolean);
  const links = LINKS.filter(({ key }) => person[key]);

  return (
    <li className="panel panel-live group flex flex-col">
      <div className={`cut-img m-1.5 overflow-hidden bg-[#0d1822] ${large ? 'aspect-[4/5]' : 'aspect-square'}`}>
        <img
          src={person.image}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
      </div>
      <div className="flex flex-1 flex-col px-5 pb-5 pt-3">
        <h3 className={large ? 'text-2xl' : 'text-xl'}>{person.name}</h3>
        {details.map((detail) => (
          <p key={detail} className="mt-1.5 text-[0.95rem] leading-snug text-mist">{detail}</p>
        ))}
        {links.length > 0 && (
          <div className="-mx-2.5 mt-auto flex justify-end pt-3">
            {links.map(({ key, label, Icon, href }) => (
              <a
                key={key}
                href={href ? href(person[key]) : person[key]}
                target={href ? undefined : '_blank'}
                rel="noopener noreferrer"
                aria-label={`${person.name}: ${label}`}
                className="grid h-10 w-10 place-items-center text-steel transition-colors hover:text-core"
              >
                <Icon size={18} />
              </a>
            ))}
          </div>
        )}
      </div>
    </li>
  );
}
