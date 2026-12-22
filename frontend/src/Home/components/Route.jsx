import React, { useEffect, useRef, useState } from "react";
import { FiArrowRight, FiArrowUpRight, FiCheck } from "react-icons/fi";
import { Link } from "react-router-dom";
import { RouteStops } from "../../data/RouteData";

const STORAGE_KEY = "raid-route-done";

// Traces join two stops and light up once the first is done. x runs from 0 to
// 1000 across the map, y is in pixels.
const TRACES = {
  wide: [
    ["python", "M70 170H270"],
    ["machine-learning", "M270 170H470"],
    ["deep-learning", "M470 170H530L590 50H690"],
    ["deep-learning", "M470 170H690"],
    ["deep-learning", "M470 170H530L590 290H690"],
    ["transformers", "M690 50H800L860 170H920"],
    ["diffusion", "M690 170H920"],
    ["reinforcement-learning", "M690 290H800L860 170H920"],
  ],
  tall: [
    ["python", "M160 60H500"],
    ["machine-learning", "M500 60H840"],
    ["deep-learning", "M840 60V135H160V210"],
    ["deep-learning", "M840 60V135H500V210"],
    ["deep-learning", "M840 60V210"],
    ["transformers", "M160 210V285H500V360"],
    ["diffusion", "M500 210V360"],
    ["reinforcement-learning", "M840 210V285H500V360"],
  ],
};
const HEIGHTS = { wide: 340, tall: 410 };

function readDone() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved.filter((id) => RouteStops.some((stop) => stop.id === id)) : [];
  } catch {
    return [];
  }
}

function ResourceLink({ link }) {
  const className =
    "group flex min-h-[4.75rem] items-center justify-between gap-5 border-t border-steel/25 px-6 py-4 transition-colors first:border-t-0 hover:bg-core/[0.07] focus-visible:-outline-offset-4 sm:px-9";
  const Icon = link.to ? FiArrowRight : FiArrowUpRight;
  const content = (
    <>
      <span>
        <span className="block text-[0.95rem] text-sand">{link.kind}</span>
        <span className="block font-head text-xl font-semibold leading-snug">{link.title}</span>
      </span>
      <Icon size={22} aria-hidden="true" className="flex-none text-steel transition-colors group-hover:text-core" />
    </>
  );
  return link.to
    ? <Link to={link.to} className={className}>{content}</Link>
    : <a href={link.href} target="_blank" rel="noopener noreferrer" className={className}>{content}</a>;
}

export function Route() {
  const [done, setDone] = useState(readDone);
  const [currentId, setCurrentId] = useState(
    () => RouteStops.find((stop) => !readDone().includes(stop.id))?.id ?? RouteStops[RouteStops.length - 1].id);
  const tabRefs = useRef({});

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(done));
    } catch { /* Private browsing: progress lasts until the page closes. */ }
  }, [done]);

  const index = RouteStops.findIndex((stop) => stop.id === currentId);
  const current = RouteStops[index];
  const isDone = done.includes(current.id);
  const next = RouteStops[index + 1];

  const toggleDone = () => {
    if (isDone) {
      setDone(done.filter((id) => id !== current.id));
      return;
    }
    setDone([...done, current.id]);
    window.dispatchEvent(new Event("spark:wave"));
  };

  const onKeyDown = (event) => {
    const move = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!move) return;
    event.preventDefault();
    const target = RouteStops[(index + move + RouteStops.length) % RouteStops.length];
    setCurrentId(target.id);
    tabRefs.current[target.id].focus();
  };

  return (
    <section id="route" className="wrap py-24 sm:py-32">
      <div data-quiet className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div>
          <h2 className="title-lg">Your route into AI</h2>
          <p className="lede mt-5">
            Pick a stop to see what to learn, read and build there. Tick off what you know, and your route lights up.
          </p>
        </div>
        <p className="font-head text-lg font-semibold text-sand" role="status">
          {done.length} of {RouteStops.length} stops done
        </p>
      </div>

      <div data-quiet className="route-map" role="tablist" aria-label="Stops on the route" onKeyDown={onKeyDown}>
        {Object.entries(TRACES).map(([size, traces]) => (
          <svg key={size} className={`route-traces route-${size}`} viewBox={`0 0 1000 ${HEIGHTS[size]}`} preserveAspectRatio="none" aria-hidden="true">
            {traces.map(([, d]) => <path key={d} d={d} className="route-trace" />)}
            {traces.map(([from, d]) => (
              <path key={d} d={d} className={`route-trace route-lit ${done.includes(from) ? "on" : ""}`} />
            ))}
          </svg>
        ))}
        {RouteStops.map((stop) => {
          const selected = stop.id === currentId;
          const finished = done.includes(stop.id);
          return (
            <button
              key={stop.id}
              ref={(element) => { tabRefs.current[stop.id] = element; }}
              type="button"
              role="tab"
              id={`stop-${stop.id}`}
              aria-selected={selected}
              aria-controls="route-panel"
              tabIndex={selected ? 0 : -1}
              onClick={() => setCurrentId(stop.id)}
              className="route-stop"
              style={{
                "--wide-x": `${stop.wide[0]}%`, "--wide-y": `${stop.wide[1]}px`,
                "--tall-x": `${stop.tall[0]}%`, "--tall-y": `${stop.tall[1]}px`,
              }}
            >
              {/* The selected stop is a dock, so the spark flies to it. */}
              {selected
                ? <span key="dock" data-spark className="route-dock" />
                : <span key="node" className={`route-node ${finished ? "on" : ""}`}>{finished && <FiCheck size={15} strokeWidth={3.5} />}</span>}
              <span className="route-label">{stop.title}{finished && <span className="sr-only">, done</span>}</span>
            </button>
          );
        })}
      </div>

      <div
        id="route-panel"
        role="tabpanel"
        aria-labelledby={`stop-${current.id}`}
        className="panel panel-still mt-8 grid lg:grid-cols-[5fr_7fr]"
        style={{ "--cut": "36px" }}
      >
        <div className="flex flex-col items-start p-6 sm:p-9">
          <h3 className="text-3xl sm:text-4xl">{current.title}</h3>
          <p className="mt-4 max-w-md text-mist lg:min-h-[7.5rem]">{current.summary}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button type="button" className={`btn btn-small ${isDone ? "btn-quiet" : ""}`} aria-pressed={isDone} onClick={toggleDone}>
              <FiCheck aria-hidden="true" /> {isDone ? "Done" : "Mark as done"}
            </button>
            {next && (
              <button type="button" className="btn btn-quiet btn-small" onClick={() => setCurrentId(next.id)}>
                Next: {next.title}
              </button>
            )}
          </div>
        </div>
        <div className="border-t border-steel/25 lg:border-l lg:border-t-0 lg:pt-6">
          {current.links.map((link) => <ResourceLink key={link.title} link={link} />)}
        </div>
      </div>
    </section>
  );
}
