import React, { useEffect } from 'react'
import { MotionConfig } from 'framer-motion';
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import './App.css'
import { usePanelTilt } from './spark/usePanelTilt';
import SparkBackground from './spark/SparkBackground.jsx';
import Navbar from './NavbarNFooter/Navbar4.jsx';
import Footer from './NavbarNFooter/Footer.jsx';
import Home from './Home/Home2.jsx';
import Project from './Projects/Project.jsx';
import Team from './Team/Team.jsx';
import Contactus from './Contact/Contactus.jsx';
import Alumni from './Alumni/Alumni.jsx';
import BlogList from './Blogs/BlogList.jsx';
import BlogPost from './Blogs/BlogPost.jsx';
import Achievements from './Achievements/Achievements.jsx';

/* A new page opens at its top, or at the section named in the link. */
function ScrollToPage() {
    const { pathname, hash } = useLocation();
    useEffect(() => {
        const target = hash && document.getElementById(hash.slice(1));
        if (target) target.scrollIntoView();
        else window.scrollTo(0, 0);
    }, [pathname, hash]);
    return null;
}

/* Each new page opens out of a diamond, the shape of the spark. */
function Pages() {
    const { pathname } = useLocation();
    return (
        <main key={pathname} className="page">
            <Routes>
                <Route path="/" element={<Home/>} />
                <Route path="/teams" element={<Team />} />
                <Route path="/projects" element={<Project />} />
                <Route path="/contactus" element={<Contactus />} />
                <Route path="/Alumni" element={<Alumni />} />
                <Route path="/achievements" element={<Achievements />} />
                <Route path="/blogs" element={<BlogList />} />
                <Route path="/blogs/:slug" element={<BlogPost />} />
            </Routes>
        </main>
    );
}

export default function App() {
    usePanelTilt();
    return (
        <MotionConfig reducedMotion="user">
            <BrowserRouter>
                <SparkBackground/>
                <Navbar/>
                <Pages/>
                <ScrollToPage/>
                <Footer/>
            </BrowserRouter>
        </MotionConfig>
    )
}
