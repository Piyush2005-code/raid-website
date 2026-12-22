import React from 'react';
import { Link } from 'react-router-dom';
import { getAllBlogs } from '@/lib/blogs';
import PageHeader from '../components/PageHeader';

const byline = (authors) =>
  authors.length > 2
    ? `${authors[0].name} and ${authors.length - 1} others`
    : authors.map((author) => author.name).join(' and ');

export default function BlogList() {
  const blogs = getAllBlogs();

  return (
    <div className="pb-32">
      <PageHeader title="Blogs">
        Articles, tutorials and technical deep dives by RAID members.
      </PageHeader>

      <ul className="wrap grid gap-5 md:grid-cols-2">
        {blogs.map((blog, i) => {
          const lead = i === 0;
          return (
            <li key={blog.slug} className={`panel panel-live group relative flex flex-col ${lead ? 'md:col-span-2 md:flex-row' : ''}`} style={{ '--cut': '30px' }}>
              {blog.heroImage && (
                <div className={`cut-img m-1.5 aspect-[16/9] overflow-hidden bg-[#0d1822] ${lead ? 'md:w-1/2 md:flex-none' : ''}`} style={{ '--cut': '28px' }}>
                  <img
                    src={blog.heroImage}
                    alt=""
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    onError={(event) => { event.currentTarget.parentElement.style.display = 'none'; }}
                  />
                </div>
              )}
              <div className="flex flex-1 flex-col p-7 sm:p-9">
                <h2 className={lead ? 'text-3xl sm:text-5xl' : 'text-2xl sm:text-3xl'}>
                  <Link to={`/blogs/${blog.slug}`} className="after:absolute after:inset-0 after:content-['']">{blog.title}</Link>
                </h2>
                {blog.description && <p className="mt-4 max-w-2xl text-mist">{blog.description}</p>}
                <p className="mt-auto pt-7 font-head font-medium text-sand">
                  {[byline(blog.authors), blog.date].filter(Boolean).join(', ')}
                </p>
              </div>
            </li>
          );
        })}
      </ul>

      {blogs.length === 0 && <p className="wrap text-mist">No posts yet. Check back soon.</p>}
    </div>
  );
}
