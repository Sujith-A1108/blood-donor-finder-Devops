import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL, CITIES, CAN_RECEIVE } from '../donors';
import { BagPicker } from '../components';

const PAGE = 12;

// Indian numbers: keep the last 10 digits and add the country code.
const intl = (phone) => `91${phone.replace(/\D/g, '').slice(-10)}`;

function FindBlood() {
  const [group, setGroup] = useState('');
  const [city, setCity] = useState('');
  const [hospital, setHospital] = useState('');
  const [compatible, setCompatible] = useState(false);
  const [donors, setDonors] = useState([]);
  const [status, setStatus] = useState('idle'); // idle | loading | done | error
  const [shown, setShown] = useState(PAGE);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!group) return undefined;
    // Cancel the previous search so a slow reply never shows the wrong group.
    const controller = new AbortController();
    setStatus('loading');
    setShown(PAGE);
    axios
      .get(API_URL, { signal: controller.signal })
      .then((res) => { setDonors(res.data); setStatus('done'); })
      .catch((err) => { if (!axios.isCancel(err)) setStatus('error'); });
    return () => controller.abort();
  }, [group, attempt]);

  const accepted = group ? (compatible ? CAN_RECEIVE[group] : [group]) : [];
  const matches = donors
    .filter((d) => accepted.includes(d.bloodGroup) && d.city.toLowerCase().includes(city.trim().toLowerCase()))
    // Exact-group donors stay at the top of the list.
    .sort((a, b) => Number(b.bloodGroup === group) - Number(a.bloodGroup === group));

  const message = `Urgent: ${group} blood is needed${hospital.trim() ? ` at ${hospital.trim()}` : ''}. ` +
    'I found your number on LifeLine. Are you able to donate?';
  const text = encodeURIComponent(message);

  return (
    <>
      <section className="hero">
        <h1>Which blood group do you need?</h1>
        <p>Tap a bag to see donors with the same group, then contact them directly.</p>
        <BagPicker name="need" label="Patient’s blood group" value={group} onChange={setGroup} />
      </section>

      <main className="content">
        <div className="filters">
          <label>City
            <input list="cities" value={city} placeholder="Any city"
              onChange={(e) => { setCity(e.target.value); setShown(PAGE); }} />
          </label>
          <label>Hospital name (added to your message)
            <input value={hospital} placeholder="Optional"
              onChange={(e) => setHospital(e.target.value)} />
          </label>
          {group && group !== 'O-' && (
            <label className="toggle">
              <input type="checkbox" checked={compatible}
                onChange={(e) => { setCompatible(e.target.checked); setShown(PAGE); }} />
              Also show compatible donors for red cells ({CAN_RECEIVE[group].slice(1).join(', ')})
            </label>
          )}
          <datalist id="cities">{CITIES.map((c) => <option key={c} value={c} />)}</datalist>
        </div>

        <div aria-live="polite">
          {!group && <p className="notice">Choose a blood group above to see matching donors.</p>}
          {group && status === 'loading' && <p className="notice">Searching for {group} donors…</p>}
          {group && status === 'error' && (
            <div className="notice bad">
              <p>Could not load donors. Check that the backend is running on port 5000.</p>
              <button className="btn" onClick={() => setAttempt(attempt + 1)}>Try again</button>
            </div>
          )}
          {group && status === 'done' && (
            <>
              <h2>{matches.length} {compatible ? `compatible ${matches.length === 1 ? 'donor' : 'donors'} for ${group}` : `${group} ${matches.length === 1 ? 'donor' : 'donors'}`}{city.trim() && ` matching “${city.trim()}”`}</h2>
              {matches.length === 0 && (
                <p className="notice">
                  No {compatible ? 'compatible' : group} donors found here. Clear the city to search everywhere, and ask the hospital blood bank.
                </p>
              )}
            </>
          )}
        </div>

        {group && status === 'done' && (
          <>
            <ul className="cards">
              {matches.slice(0, shown).map((d) => (
                <li key={d._id} className="card">
                  <span className="drop" aria-label={`Blood group ${d.bloodGroup}`}><b>{d.bloodGroup}</b></span>
                  <div className="who">
                    <h3>{d.name}</h3>
                    <p>{d.city}</p>
                    {d.bloodGroup !== group && <p className="tag">Compatible, not the same group</p>}
                    <p className="phone">{d.phone}</p>
                  </div>
                  <div className="actions">
                    <a className="btn" href={`tel:+${intl(d.phone)}`}>Call</a>
                    <a className="btn wa" target="_blank" rel="noreferrer"
                      href={`https://wa.me/${intl(d.phone)}?text=${text}`}>WhatsApp</a>
                    <a className="btn ghost" href={`sms:+${intl(d.phone)}?body=${text}`}>SMS</a>
                  </div>
                </li>
              ))}
            </ul>
            {matches.length > shown && (
              <button className="btn ghost more" onClick={() => setShown(shown + PAGE)}>Show more donors</button>
            )}
          </>
        )}
      </main>
    </>
  );
}

export default FindBlood;
