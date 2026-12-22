import React from "react";
import { FiArrowRight, FiArrowUpRight } from "react-icons/fi";
import { Link } from "react-router-dom";
import { getAllBlogs } from "@/lib/blogs";

const courses = [
  {
    title: "Machine Learning",
    source: "Coursera specialisation",
    href: "https://www.coursera.org/specializations/machine-learning-introduction",
  },
  {
    title: "Python Programming",
    source: "W3Schools reference",
    href: "https://www.w3schools.com/python/",
  },
];

const row =
  "group flex items-center justify-between gap-6 border-t border-steel/25 px-6 py-5 transition-colors hover:bg-core/[0.07] focus-visible:-outline-offset-4 sm:px-9";

export const BouncyCardsFeatures = () => (
  <section className="wrap grid gap-12 py-28 sm:py-36 lg:grid-cols-[5fr_7fr]">
    <div>
      <div data-quiet>
      <h2 className="title-lg">Start here</h2>
      <p className="lede mt-5">
        Two courses to get going, and our own posts for when you want to know how things work.
      </p>
      </div>
      <Link to="/blogs" className="btn btn-quiet mt-8">
        All posts <FiArrowRight aria-hidden="true" />
      </Link>
      <span data-spark className="dock ml-[12%] mt-16 hidden lg:block" />
    </div>

    <div className="panel" style={{ "--cut": "32px" }}>
      <h3 className="px-6 pb-4 pt-7 text-xl text-sand sm:px-9">Courses</h3>
      {courses.map((course) => (
        <a key={course.href} href={course.href} target="_blank" rel="noopener noreferrer" className={row}>
          <span>
            <span className="block font-head text-xl font-semibold">{course.title}</span>
            <span className="text-mist">{course.source}</span>
          </span>
          <FiArrowUpRight size={22} aria-hidden="true" className="flex-none text-steel transition-colors group-hover:text-core" />
        </a>
      ))}
      <h3 className="border-t border-steel/25 px-6 pb-4 pt-9 text-xl text-sand sm:px-9">From our blog</h3>
      {getAllBlogs().slice(0, 4).map((blog) => (
        <Link key={blog.slug} to={`/blogs/${blog.slug}`} className={row}>
          <span className="font-head text-xl font-semibold leading-snug">{blog.title}</span>
          <FiArrowRight size={22} aria-hidden="true" className="flex-none text-steel transition-colors group-hover:text-core" />
        </Link>
      ))}
    </div>
  </section>
);
