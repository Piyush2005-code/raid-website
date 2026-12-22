import React from "react";

const seasons = [
  {
    title: "WARP",
    when: "Every winter",
    subtitle: "Winter Adventures with RAID Projects",
    description:
      "A structured programme where students go deep on real AI problems through guided, hands-on projects.",
    color: "var(--core)",
    glow: "radial-gradient(120% 90% at 100% 0%, rgba(47,224,245,0.24), transparent 62%), #071019",
  },
  {
    title: "Summer RAID",
    when: "Every summer",
    subtitle: "Seniors mentor juniors",
    description:
      "Summer-long AI projects built on peer learning. Skills grow fast, and the mentorship bonds last.",
    color: "var(--ember)",
    glow: "radial-gradient(120% 90% at 0% 100%, rgba(255,107,61,0.28), transparent 62%), #0f0b0c",
  },
];

const always = [
  {
    title: "Paper reading",
    when: "Every week",
    description:
      "Members take apart landmark AI papers together, turning dense PDFs into shared understanding and open discussion.",
  },
  {
    title: "Alumni network",
    when: "All year",
    description:
      "RAID alumni at companies and PhD programmes around the world share insights, referrals and career guidance.",
  },
];

export function About() {
  return (
    <section id="about" className="wrap py-28 sm:py-36">
      <div className="mb-14 flex items-start gap-6 sm:mb-20 sm:gap-14">
        <span data-spark className="dock mt-1 sm:ml-[3vw]" />
        <div data-quiet>
          <h2 className="title-lg">Building AI engineers from scratch</h2>
          <p className="lede mt-6">
            Hands-on projects, rigorous research and a community that learns by building, all year round.
          </p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[7fr_6fr]">
        {seasons.map((season) => (
          <article
            key={season.title}
            className="panel flex min-h-[23rem] flex-col justify-between p-7 sm:p-10"
            style={{ "--cut": "44px", "--fill": season.glow, "--edge": `color-mix(in srgb, ${season.color} 55%, transparent)` }}
          >
            <p className="font-head text-lg font-semibold" style={{ color: season.color }}>{season.when}</p>
            <div>
              <h3 className="text-[clamp(2.6rem,5vw,4.5rem)] leading-none">{season.title}</h3>
              <p className="mt-3 font-head text-lg font-medium text-sand">{season.subtitle}</p>
              <p className="mt-3 max-w-md text-mist">{season.description}</p>
            </div>
          </article>
        ))}
      </div>

      <dl className="panel mt-5 grid md:grid-cols-2">
        {always.map((item, i) => (
          <div key={item.title} className={`p-7 sm:p-10 ${i ? "border-t border-steel/25 md:border-l md:border-t-0" : ""}`}>
            <dt className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <span className="font-head text-3xl font-bold tracking-tight">{item.title}</span>
              <span className="font-head font-semibold text-steel">{item.when}</span>
            </dt>
            <dd className="mt-3 max-w-lg text-mist">{item.description}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
