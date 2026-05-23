import { useEffect, useState } from 'react';
import api from '../../utils/api';

/**
 * @param {object[]} filterConfig  - APP_CONFIG.filters
 * @param {string}   search
 * @param {function} onSearch
 * @param {object}   filters
 * @param {function} onFilter  - (key, value) => void
 * @param {function} onReset
 */
export default function FilterBar({ filterConfig = [], search, onSearch, filters, onFilter, onReset }) {
  const [refs, setRefs] = useState({});

  useEffect(() => {
    const refFilters = filterConfig.filter(f => f.refEndpoint);
    if (!refFilters.length) return;
    Promise.all(
      refFilters.map(f => api.get(`/${f.refEndpoint}`).then(r => ({ key: f.key, data: r.data })))
    ).then(results => {
      const map = {};
      results.forEach(({ key, data }) => { map[key] = data; });
      setRefs(map);
    }).catch(() => {});
  }, [JSON.stringify(filterConfig)]);

  return (
    <div className="filter-bar">
      <div className="search-box">
        <span className="search-icon"><i className="bi bi-search"></i></span>
        <input
          className="search-input"
          placeholder="Поиск..."
          value={search}
          onChange={e => onSearch(e.target.value)}
        />
      </div>

      {filterConfig.map(f => {
        if (f.refEndpoint) {
          const options = refs[f.key] || [];
          return (
            <select
              key={f.key}
              className="form-control"
              style={{ width: 'auto', minWidth: 140 }}
              value={filters[f.key] || ''}
              onChange={e => onFilter(f.key, e.target.value ? Number(e.target.value) : '')}
            >
              <option value="">Все: {f.label}</option>
              {options.map(opt => (
                <option key={opt.id} value={opt.id}>{opt.name || opt.title}</option>
              ))}
            </select>
          );
        }
        if (f.type === 'boolean') {
          return (
            <select
              key={f.key}
              className="form-control"
              style={{ width: 'auto', minWidth: 140 }}
              value={filters[f.key] ?? ''}
              onChange={e => onFilter(f.key, e.target.value === '' ? '' : e.target.value === 'true')}
            >
              <option value="">Все: {f.label}</option>
              <option value="true">Да</option>
              <option value="false">Нет</option>
            </select>
          );
        }
        return (
          <input
            key={f.key}
            className="form-control"
            style={{ width: 'auto', minWidth: 140 }}
            placeholder={f.label}
            value={filters[f.key] || ''}
            onChange={e => onFilter(f.key, e.target.value)}
          />
        );
      })}

      {(search || Object.values(filters).some(v => v !== '')) && (
        <button className="btn btn-ghost btn-sm" onClick={onReset}>
          <i className="bi bi-x-circle"></i> Сброс
        </button>
      )}
    </div>
  );
}
