import React, { useState } from 'react';
import axios from 'axios';
import { API_URL, CITIES } from '../donors';
import { BagPicker } from '../components';

const EMPTY = { name: '', bloodGroup: '', city: '', phone: '' };

function AddDonor() {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState({ type: 'idle' });

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const { consent, ...details } = form;
    const donor = { ...details, name: form.name.trim(), city: form.city.trim() };
    if (!donor.name || !donor.city) {
      setStatus({ type: 'error', message: 'Enter a name and a city.' });
      return;
    }
    setStatus({ type: 'saving' });
    try {
      await axios.post(API_URL, donor);
      setStatus({ type: 'saved', message: `${donor.name} added as a ${donor.bloodGroup} donor.` });
      setForm(EMPTY);
    } catch (err) {
      const reason = err.response?.data?.error || 'Check that the backend is running.';
      setStatus({ type: 'error', message: `Donor not added. ${reason}` });
    }
  };

  return (
    <>
      <section className="hero">
        <h1>Add a new donor</h1>
        <p>Patients with the same blood group will be able to see these details and get in touch.</p>
      </section>

      <main className="content">
        <form className="panel" onSubmit={submit}>
          <label>Full name
            <input value={form.name} onChange={set('name')} required autoComplete="name" />
          </label>
          <BagPicker name="donor" label="Blood group" value={form.bloodGroup}
            onChange={(bloodGroup) => setForm({ ...form, bloodGroup })} />
          <label>City
            <input list="donor-cities" value={form.city} onChange={set('city')} required />
          </label>
          <datalist id="donor-cities">{CITIES.map((c) => <option key={c} value={c} />)}</datalist>
          <label>Mobile number (10 digits)
            <input type="tel" inputMode="numeric" value={form.phone} required
              pattern="[6-9][0-9]{9}" maxLength="10" title="10 digits, starting with 6, 7, 8 or 9"
              onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '') })} />
          </label>
          <label className="consent">
            <input type="checkbox" required checked={Boolean(form.consent)}
              onChange={(e) => setForm({ ...form, consent: e.target.checked })} />
            The donor agrees to have their name, city and number shown to patients.
          </label>
          <button className="btn big" disabled={status.type === 'saving'}>
            {status.type === 'saving' ? 'Adding…' : 'Add donor'}
          </button>
          <p role="status" className={status.type === 'error' ? 'result bad' : 'result'}>{status.message}</p>
        </form>
      </main>
    </>
  );
}

export default AddDonor;
