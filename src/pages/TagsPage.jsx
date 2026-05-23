import { useState } from 'react';
import { APP_CONFIG } from '../config';
import { useCrud } from '../hooks/useCrud';
import { useSearch } from '../hooks/useSearch';
import { useAuth } from '../context/AuthContext';
import EntityForm from '../components/shared/EntityForm';
import Modal from '../components/ui/Modal';

export default function TagsPage() {
  const cfg = APP_CONFIG;
  const { isAdmin, user } = useAuth();

  const { search, setSearch, params } = useSearch();
  const { items, loading, error, create, update, remove } = useCrud(cfg.tag?.endpoint, params);
  const { items: primaryItems }   = useCrud(cfg.primary.endpoint);
  const { items: secondaryItems } = useCrud(cfg.secondary.endpoint);
  const { items: users } = useCrud('users');

  const [modal,   setModal]   = useState(null);
  const [editing, setEditing] = useState(null);
  const [saving,  setSaving]  = useState(false);
  const [saveErr, setSaveErr] = useState('');

  const openCreate = () => { setEditing(null); setSaveErr(''); setModal('create'); };
  const openEdit   = (item) => { setEditing(item); setSaveErr(''); setModal('edit'); };
  const closeModal = () => { setModal(null); setEditing(null); };

  const handleSubmit = async (values) => {
    setSaving(true); setSaveErr('');
    try {
      const payload = { ...values };
      // For streamingArtist theme, attach current user as creator of the track
      if (!editing && cfg.themeKey === 'streamingArtist' && user) {
        payload.userId = user.id;
        // also set artistId for tracks to keep data consistent
        payload.artistId = user.id;
      }
      if (modal === 'edit') await update(editing.id, payload);
      else await create(payload);
      closeModal();
    } catch (e) {
      setSaveErr(e.response?.data?.error || 'Ошибка');
    } finally {
      setSaving(false);
    }
  };

  const getRefName = (item) => {
    // Find what primary/secondary this tag belongs to
    for (const [k, v] of Object.entries(item)) {
      if (k.endsWith('Id') && typeof v === 'number') {
        const inPrimary = primaryItems.find(x => x.id === v);
        if (inPrimary) return inPrimary.name || inPrimary.title || '';
        const inSecondary = secondaryItems.find(x => x.id === v);
        if (inSecondary) return inSecondary.name || inSecondary.title || '';
      }
    }
    return '';
  };

  const filtered = items.filter(it =>
    !search || (it.name || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <i className={`bi bi-${cfg.tag.icon}`} style={{ fontSize: '1.4rem', color: 'var(--accent)' }}></i>
        <h1 className="page-title">{cfg.tag.plural}</h1>
        {(isAdmin || (cfg.themeKey === 'streamingArtist' && user)) && (
          <div className="page-header-actions">
            <button className="btn btn-primary" onClick={openCreate}>
              <i className="bi bi-plus"></i> Создать {cfg.tag.singular}
            </button>
          </div>
        )}
      </div>

      {/* Search */}
      <div className="filter-bar">
        <div className="search-box">
          <span className="search-icon"><i className="bi bi-search"></i></span>
          <input
            className="search-input"
            placeholder="Поиск..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading && <div className="loading"><span className="spinner"></span> Загрузка...</div>}
      {error   && <div className="alert alert-error">{error}</div>}

      {!loading && !error && filtered.length === 0 && (
        <div className="empty-state">
          <i className={`bi bi-${cfg.tag.icon}`}></i>
          <p>Ничего не найдено.</p>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {filtered.map(item => {
          const ref = getRefName(item);
          const owner = users.find(u => u.id === item.userId) || users.find(u => u.id === item.artistId);
          const ownerName = owner ? (owner.username || owner.name || owner.title) : '';
          return (
            <div key={item.id} className="card" style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
              {item.color && (
                <span style={{ width: 10, height: 10, background: item.color, display: 'inline-block', flexShrink: 0 }}></span>
              )}
              <i className={`bi bi-${cfg.tag.icon}`} style={{ color: 'var(--accent)', flexShrink: 0 }}></i>
              <span style={{ flex: 1, fontWeight: 500 }}>{item.name}</span>
              {item.type && <span className="badge">{item.type}</span>}
              {item.duration && <span className="badge"><i className="bi bi-clock"></i> {item.duration}</span>}
              {item.trackNumber !== undefined && <span className="badge">#{item.trackNumber}</span>}
              {item.number !== undefined && <span className="badge">#{item.number}</span>}
              {ref && <span className="badge badge-accent">{ref}</span>}
              {ownerName && <span className="badge" style={{ marginLeft: 6 }}>{ownerName}</span>}
              {(isAdmin || (user && Number(item.userId) === Number(user.id))) && (
                <div style={{ display: 'flex', gap: 4 }}>
                  <button className="btn btn-ghost btn-sm btn-icon" onClick={() => openEdit(item)}>
                    <i className="bi bi-pencil"></i>
                  </button>
                  <button className="btn btn-ghost btn-sm btn-icon" style={{ color: 'var(--danger)' }} onClick={() => remove(item.id)}>
                    <i className="bi bi-trash"></i>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {modal && (
        <Modal
          title={modal === 'edit' ? `Редактировать ${cfg.tag.singular}` : `Новый ${cfg.tag.singular}`}
          onClose={closeModal}
        >
            {
              (() => {
                // Prepare refs override so album select shows only albums created by current user
                const refsOverride = {};
                const albumEp = cfg.primary.endpoint;
                if (cfg.themeKey === 'streamingArtist') {
                  if (user && !isAdmin) {
                    refsOverride[albumEp] = primaryItems.filter(p => Number(p.userId) === Number(user.id));
                  } else {
                    refsOverride[albumEp] = primaryItems;
                  }
                }
                return (
                  <EntityForm
                    fields={cfg.tagFields}
                    initial={editing || {}}
                    onSubmit={handleSubmit}
                    onCancel={closeModal}
                    loading={saving}
                    error={saveErr}
                    refsOverride={refsOverride}
                  />
                );
              })()
            }
        </Modal>
      )}
    </div>
  );
}
