import React from 'react';

/** Page title, with a dock on the right where the background's spark settles. */
export default function PageHeader({ title, children }) {
  return (
    <header className="wrap flex flex-col-reverse items-start gap-11 pb-16 pt-28 sm:flex-row sm:justify-between sm:pt-44">
      <div data-quiet>
        <h1 className="title-xl">{title}</h1>
        {children && <p className="lede mt-7">{children}</p>}
      </div>
      <span data-spark className="dock ml-3 sm:mr-[6vw] sm:mt-6" />
    </header>
  );
}
