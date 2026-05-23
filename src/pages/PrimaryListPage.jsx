import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { APP_CONFIG } from '../config';
import { useCrud } from '../hooks/useCrud';
import { useSearch } from '../hooks/useSearch';
import { useFavorites } from '../hooks/useFavorites';
import { useAuth } from '../context/AuthContext';
import EntityCard from '../components/shared/EntityCard';
import EntityForm from '../components/shared/EntityForm';
import FilterBar from '../components/shared/FilterBar';
import Modal from '../components/ui/Modal';

export default function PrimaryListPage() {
  const cfg       = APP_CONFIG;
  const { user, isAdmin } = useAuth();
  const navigate  = useNavigate();

  const { search, setSearch, filters, setFilter, reset, params } = useSearch();
  const { items, loading, error, create, update, remove } = useCrud(cfg.primary.endpoint, params);
  const { items: tagItems } = useCrud(cfg.tag?.endpoint);
  const { items: secondaryItems } = useCrud(cfg.secondary.endpoint);
  const { isFav, toggle } = useFavorites(cfg.primary.endpoint);

  const [modal,   setModal]   = useState(null); // null | 'create' | 'edit'
  const [editing, setEditing] = useState(null);
  const [saving,  setSaving]  = useState(false);
  const [saveErr, setSaveErr] = useState('');
  const [confirm, setConfirm] = useState(null); // item to delete

  // Build refs for card subtitle
  const refs = { [cfg.secondary.endpoint]: secondaryItems };

  const canCreate = user && (isAdmin || cfg.userCanCreate !== false);

  const openCreate = () => { setEditing(null); setSaveErr(''); setModal('create'); };
  const openEdit   = (item) => { setEditing(item); setSaveErr(''); setModal('edit'); };
  const closeModal = () => { setModal(null); setEditing(null); };

  const buildPayload = (values) => ({
    ...values,
    userId:    user?.id,
    createdAt: editing?.createdAt || new Date().toISOString(),
  });

  const handleSubmit = async (values) => {
    setSaving(true); setSaveErr('');
    try {
      if (modal === 'edit') await update(editing.id, buildPayload(values));
      else await create(buildPayload(values));
      closeModal();
    } catch (e) {
      setSaveErr(e.response?.data?.error || 'Ошибка сохранения');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    try { await remove(item.id); setConfirm(null); } catch {}
  };

  const fields = cfg.primaryFields;

  return (
    <div>
      <div className="page-header">
        <i className={`bi bi-${cfg.primary.icon}`} style={{ fontSize: '1.4rem', color: 'var(--accent)' }}></i>
        <h1 className="page-title">{cfg.primary.plural}</h1>
        <div className="page-header-actions">
          {canCreate && (
            <button className="btn btn-primary" onClick={openCreate}>
              <i className="bi bi-plus"></i> Создать {cfg.primary.singular}
            </button>
          )}
        </div>
      </div>

      <FilterBar
        filterConfig={cfg.filters}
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
          <i className={`bi bi-${cfg.primary.icon}`}></i>
          <p>Здесь пока ничего нет. {canCreate && 'Создайте первый элемент.'}</p>
        </div>
      )}

      <div className="grid grid-3">
        {items.map(item => (
          <EntityCard
            key={item.id}
            item={item}
            cardConfig={cfg.primaryCard}
            refs={refs}
            tags={tagItems}
            onView={(it) => navigate(`/${cfg.primary.endpoint}/${it.id}`)}
            onEdit={openEdit}
            onDelete={(it) => setConfirm(it)}
            onFav={cfg.favorites?.enabled ? toggle : null}
            isFav={isFav(item.id)}
            showFav={!!user && cfg.favorites?.enabled}
            canEdit={isAdmin || (user && Number(item.userId) === Number(user.id))}
          />
        ))}
      </div>

      {/* Create / Edit modal */}
      {modal && (
        <Modal
          title={modal === 'edit' ? `Редактировать ${cfg.primary.singular}` : `Новый ${cfg.primary.singular}`}
          onClose={closeModal}
        >
          <EntityForm
            fields={fields}
            initial={editing || {}}
            onSubmit={handleSubmit}
            onCancel={closeModal}
            loading={saving}
            error={saveErr}
          />
        </Modal>
      )}

      {/* Confirm delete */}
      {confirm && (
        <Modal title="Удалить?" onClose={() => setConfirm(null)}>
          <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>
            Вы уверены, что хотите удалить <strong>{confirm.name || confirm.title}</strong>?
          </p>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-danger" onClick={() => handleDelete(confirm)}>
              <i className="bi bi-trash"></i> Удалить
            </button>
            <button className="btn btn-secondary" onClick={() => setConfirm(null)}>Отмена</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
