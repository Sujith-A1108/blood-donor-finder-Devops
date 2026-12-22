import React, { useState, useEffect } from 'react';
import FindBlood from './pages/FindBlood';
import AddDonor from './pages/AddDonor';
import SimpleList from './pages/SimpleList';
import './hospital.css';

const PAGES = {
  '#/': ['Find blood', FindBlood],
  '#/add-donor': ['Add donor', AddDonor],
  '#/simple': ['Simple list', SimpleList],
};

function App() {
  const [hash, setHash] = useState(window.location.hash);

  useEffect(() => {
    const update = () => { setHash(window.location.hash); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);

  const current = PAGES[hash] ? hash : '#/';
  const Page = PAGES[current][1];

  return (
    <>
      <header className="topbar">
        <a className="brand" href="#/"><span aria-hidden="true">✚</span> LifeLine Hospital</a>
        <nav>
          {Object.entries(PAGES).map(([path, [label]]) => (
            <a key={path} href={path} aria-current={path === current ? 'page' : undefined}>{label}</a>
          ))}
        </nav>
      </header>
      <Page />
      <footer>Blood must be tested and cross-matched by the hospital before any transfusion.</footer>
    </>
  );
}

export default App;
