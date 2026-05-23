import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { APP_CONFIG } from '../config';
import { useCrud } from '../hooks/useCrud';
import { useSearch } from '../hooks/useSearch';
import { useAuth } from '../context/AuthContext';
import EntityCard from '../components/shared/EntityCard';
import EntityForm from '../components/shared/EntityForm';
import FilterBar from '../components/shared/FilterBar';
import Modal from '../components/ui/Modal';

export default function SecondaryListPage() {
  const cfg = APP_CONFIG;
  const { isAdmin, user } = useAuth();
  const navigate = useNavigate();

  const { search, setSearch, filters, setFilter, reset, params } = useSearch();
  const { items, loading, error, create, update, remove } = useCrud(cfg.secondary.endpoint, params);

  const [modal,   setModal]   = useState(null);
  const [editing, setEditing] = useState(null);
  const [saving,  setSaving]  = useState(false);
  const [saveErr, setSaveErr] = useState('');
  const [confirm, setConfirm] = useState(null);

  const openCreate = () => { setEditing(null); setSaveErr(''); setModal('create'); };
  const openEdit   = (item) => { setEditing(item); setSaveErr(''); setModal('edit'); };
  const closeModal = () => { setModal(null); setEditing(null); };

  const handleSubmit = async (values) => {
    setSaving(true); setSaveErr('');
    try {
      if (modal === 'edit') await update(editing.id, values);
      else await create(values);
      closeModal();
    } catch (e) {
      setSaveErr(e.response?.data?.error || 'Ошибка сохранения');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <i className={`bi bi-${cfg.secondary.icon}`} style={{ fontSize: '1.4rem', color: 'var(--accent)' }}></i>
        <h1 className="page-title">{cfg.secondary.plural}</h1>
        {isAdmin && (
          <div className="page-header-actions">
            <button className="btn btn-primary" onClick={openCreate}>
              <i className="bi bi-plus"></i> Создать {cfg.secondary.singular}
            </button>
          </div>
        )}
      </div>

      <FilterBar
        filterConfig={[]}
        search={search}
        onSearch={setSearch}
        filters={filters}
        onFilter={setFilter}
        onReset={reset}
      />

      {loading && <div className="loading"><span className="spinner"></span> Загрузка...</div>}
      {error   && <div className="alert alert-error"><i className="bi bi-exclamation-triangle"></i> {error}</div>}

      {!loading && !error && items.length === 0 && (
        <div className="empty-state">
          <i className={`bi bi-${cfg.secondary.icon}`}></i>
          <p>Нет записей.</p>
        </div>
      )}

      <div className="grid grid-3">
        {items.map(item => (
          <EntityCard
            key={item.id}
            item={item}
            cardConfig={cfg.secondaryCard}
            refs={{}}
            tags={[]}
            onView={(it) => navigate(`/${cfg.secondary.endpoint}/${it.id}`)}
            onEdit={isAdmin ? openEdit : null}
            onDelete={isAdmin ? (it) => setConfirm(it) : null}
            showFav={false}
            canEdit={isAdmin}
          />
        ))}
      </div>

      {modal && (
        <Modal
          title={modal === 'edit' ? `Редактировать ${cfg.secondary.singular}` : `Новый ${cfg.secondary.singular}`}
          onClose={closeModal}
        >
          <EntityForm
            fields={cfg.secondaryFields}
            initial={editing || {}}
            onSubmit={handleSubmit}
            onCancel={closeModal}
            loading={saving}
            error={saveErr}
          />
        </Modal>
      )}

      {confirm && (
        <Modal title="Удалить?" onClose={() => setConfirm(null)}>
          <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>
            Удалить <strong>{confirm.name}</strong>?
          </p>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-danger" onClick={async () => { await remove(confirm.id); setConfirm(null); }}>
              <i className="bi bi-trash"></i> Удалить
            </button>
            <button className="btn btn-secondary" onClick={() => setConfirm(null)}>Отмена</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
