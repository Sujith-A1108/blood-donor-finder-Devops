import React from 'react';
import { BLOOD_GROUPS } from './donors';

// Blood-group picker drawn as a rack of blood bags; the chosen bag fills up.
export function BagPicker({ value, onChange, name, label }) {
  return (
    <fieldset className="rack">
      <legend>{label}</legend>
      <div className="bags">
        {BLOOD_GROUPS.map((group) => (
          <label key={group} className="bag">
            <input type="radio" name={name} value={group} required
              checked={value === group} onChange={() => onChange(group)} />
            <span className="bag-body"><b>{group}</b></span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
