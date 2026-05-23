import { useState, useEffect } from 'react';
import { useCrud } from '../../hooks/useCrud';

/**
 * Renders a form based on field config.
 * @param {object} fields    - from APP_CONFIG.*Fields
 * @param {object} initial   - initial values for edit
 * @param {function} onSubmit
 * @param {function} onCancel
 * @param {boolean} loading
 * @param {string} error
 */
export default function EntityForm({ fields, initial = {}, onSubmit, onCancel, loading, error, refsOverride = {} }) {
  const [values, setValues] = useState({});

  // Load reference data for select fields
  const refEndpoints = [...new Set(
    Object.values(fields)
      .filter(f => (f.type === 'select' || f.type === 'multiselect') && f.refEndpoint)
      .map(f => f.refEndpoint)
  )];

  // We use separate useCrud calls — but since hooks can't be called conditionally
  // we'll load refs manually
  const [refs, setRefs] = useState({});

  useEffect(() => {
    // Build initial values from field config
    const init = {};
    Object.entries(fields).forEach(([, f]) => {
      init[f.key] = initial[f.key] ?? (f.type === 'checkbox' ? false : f.type === 'multiselect' ? [] : '');
    });
    setValues(init);
  }, [JSON.stringify(initial), JSON.stringify(fields)]);

  useEffect(() => {
    // Load reference data for selects. Merge with any overrides passed from parent.
    if (!refEndpoints.length) return;
    import('../../utils/api').then(({ default: api }) => {
      Promise.all(
        refEndpoints.map(ep => api.get(`/${ep}`).then(r => ({ ep, data: r.data })))
      ).then(results => {
        const map = {};
        results.forEach(({ ep, data }) => { map[ep] = data; });
        // apply overrides
        Object.keys(refsOverride || {}).forEach(k => { map[k] = refsOverride[k]; });
        setRefs(map);
      });
    });
  }, [refEndpoints.join(','), JSON.stringify(refsOverride)]);

  const set = (key, value) => setValues(prev => ({ ...prev, [key]: value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(values);
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && (
        <div className="alert alert-error" style={{ marginBottom: 16 }}>
          <i className="bi bi-exclamation-triangle"></i> {error}
        </div>
      )}

      {Object.entries(fields).map(([name, f]) => (
        <div className="form-group" key={f.key}>
          <label className="form-label">
            {f.label} {f.required && <span style={{ color: 'var(--danger)' }}>*</span>}
          </label>
          <FieldInput
            field={f}
            value={values[f.key]}
            onChange={v => set(f.key, v)}
            refs={refs}
            refsOverride={refsOverride}
          />
        </div>
      ))}

      <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? <><span className="spinner"></span> Сохранение...</> : 'Сохранить'}
        </button>
        {onCancel && (
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Отмена
          </button>
        )}
      </div>
    </form>
  );
}

function FieldInput({ field, value, onChange, refs, refsOverride }) {
  const f = field;

  if (f.type === 'textarea') {
    return (
      <textarea
        className="form-control"
        value={value || ''}
        onChange={e => onChange(e.target.value)}
        required={f.required}
        rows={4}
      />
    );
  }

  if (f.type === 'checkbox') {
    return (
      <div className="form-check">
        <input
          type="checkbox"
          checked={!!value}
          onChange={e => onChange(e.target.checked)}
          id={f.key}
        />
        <label htmlFor={f.key} style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
          {f.label}
        </label>
      </div>
    );
  }

  if (f.type === 'color') {
    return (
      <input
        type="color"
        value={value || '#4caf50'}
        onChange={e => onChange(e.target.value)}
        style={{ height: 38, padding: 2, background: 'var(--bg-surface)', border: '1px solid var(--border)' }}
      />
    );
  }

  if (f.type === 'select') {
    const options = (refsOverride && refsOverride[f.refEndpoint]) || refs[f.refEndpoint] || [];
    return (
      <select
        className="form-control"
        value={value || ''}
        onChange={e => onChange(e.target.value ? Number(e.target.value) : '')}
        required={f.required}
      >
        <option value="">-- выберите --</option>
        {options.map(opt => (
          <option key={opt.id} value={opt.id}>{opt.name || opt.title}</option>
        ))}
      </select>
    );
  }

  if (f.type === 'select-static') {
    return (
      <select
        className="form-control"
        value={value || ''}
        onChange={e => onChange(e.target.value)}
        required={f.required}
      >
        {(f.options || []).map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    );
  }

  if (f.type === 'multiselect') {
    const options = refs[f.refEndpoint] || [];
    const selected = Array.isArray(value) ? value : [];
    return (
      <div className="multiselect-options">
        {options.map(opt => (
          <label key={opt.id} className={`multiselect-option${selected.includes(opt.id) ? ' selected' : ''}`}>
            <input
              type="checkbox"
              checked={selected.includes(opt.id)}
              onChange={() => {
                const next = selected.includes(opt.id)
                  ? selected.filter(id => id !== opt.id)
                  : [...selected, opt.id];
                onChange(next);
              }}
            />
            {opt.name || opt.title}
          </label>
        ))}
        {!options.length && (
          <div style={{ padding: 10, color: 'var(--text-dim)', fontSize: '0.85rem' }}>
            Нет доступных вариантов
          </div>
        )}
      </div>
    );
  }

  return (
    <input
      type={f.type === 'number' ? 'number' : f.type === 'datetime-local' ? 'datetime-local' : 'text'}
      className="form-control"
      value={value || ''}
      onChange={e => onChange(f.type === 'number' ? Number(e.target.value) : e.target.value)}
      required={f.required}
    />
  );
}
