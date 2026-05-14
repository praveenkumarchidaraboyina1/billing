'use client';

import { useEffect, useState } from 'react';
import { getServices, saveService, updateService, deleteService } from '@/lib/storage';
import { Service } from '@/lib/types';
import { SERVICE_CATEGORIES } from '@/lib/constants';
import { formatCurrency } from '@/lib/calculations';
import { Plus, Pencil, Trash2, Clock, X, Search, Scissors } from 'lucide-react';

const emptyService = (): Omit<Service, 'id'> => ({
  name: '',
  category: SERVICE_CATEGORIES[0],
  price: 0,
  duration: 30,
  description: '',
});

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [form, setForm] = useState<Omit<Service, 'id'>>(emptyService());
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const refresh = () => setServices(getServices());

  useEffect(() => {
    refresh();
  }, []);

  const usedCategories = ['All', ...SERVICE_CATEGORIES.filter((c) =>
    services.some((s) => s.category === c),
  )];

  const filtered = services.filter((s) => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = activeCategory === 'All' || s.category === activeCategory;
    return matchSearch && matchCat;
  });

  const openAdd = () => {
    setEditingService(null);
    setForm(emptyService());
    setFormErrors({});
    setShowModal(true);
  };

  const openEdit = (service: Service) => {
    setEditingService(service);
    setForm({
      name: service.name,
      category: service.category,
      price: service.price,
      duration: service.duration ?? 30,
      description: service.description ?? '',
    });
    setFormErrors({});
    setShowModal(true);
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Service name is required';
    if (!form.price || form.price <= 0) e.price = 'Price must be greater than 0';
    setFormErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    if (editingService) {
      updateService({ ...form, id: editingService.id });
    } else {
      saveService({ ...form, id: crypto.randomUUID() });
    }
    setShowModal(false);
    refresh();
  };

  const handleDelete = (id: string) => {
    deleteService(id);
    setDeleteConfirm(null);
    refresh();
  };

  const grouped = SERVICE_CATEGORIES.reduce<Record<string, Service[]>>((acc, cat) => {
    const inCat = filtered.filter((s) => s.category === cat);
    if (inCat.length > 0) acc[cat] = inCat;
    return acc;
  }, {});

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="card flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-2.5 h-4 w-4" style={{ color: 'var(--color-text-secondary)' }} />
          <input
            className="input-field pl-9"
            placeholder="Search services..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {usedCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className="rounded-full px-3 py-1.5 text-xs font-medium transition-colors"
              style={
                activeCategory === cat
                  ? { background: 'var(--color-primary)', color: 'white' }
                  : { background: 'var(--color-primary-light)', color: 'var(--color-primary)' }
              }
            >
              {cat}
            </button>
          ))}
        </div>
        <button onClick={openAdd} className="btn-primary ml-auto shrink-0">
          <Plus className="h-4 w-4" />
          Add Service
        </button>
      </div>

      {/* Service groups */}
      {Object.keys(grouped).length === 0 ? (
        <div className="card flex flex-col items-center justify-center py-16">
          <Scissors className="mb-3 h-10 w-10" style={{ color: 'var(--color-border)' }} />
          <p className="font-medium" style={{ color: 'var(--color-text-secondary)' }}>
            No services found
          </p>
          <button onClick={openAdd} className="btn-primary mt-3">
            <Plus className="h-4 w-4" />
            Add your first service
          </button>
        </div>
      ) : (
        Object.entries(grouped).map(([category, items]) => (
          <div key={category} className="card space-y-3">
            <div className="flex items-center gap-2">
              <span
                className="rounded-full px-2.5 py-0.5 text-xs font-semibold"
                style={{ background: 'var(--color-primary-light)', color: 'var(--color-primary)' }}
              >
                {category}
              </span>
              <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                {items.length} service{items.length !== 1 ? 's' : ''}
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {items.map((service) => (
                <div
                  key={service.id}
                  className="rounded-xl border p-3 transition-all"
                  style={{ borderColor: 'var(--color-border)' }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium leading-tight" style={{ color: 'var(--color-text-primary)' }}>
                        {service.name}
                      </p>
                      {service.duration && (
                        <p className="mt-0.5 flex items-center gap-1 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                          <Clock className="h-3 w-3" />
                          {service.duration} min
                        </p>
                      )}
                      {service.description && (
                        <p className="mt-1 text-xs line-clamp-2" style={{ color: 'var(--color-text-secondary)' }}>
                          {service.description}
                        </p>
                      )}
                    </div>
                    <p className="shrink-0 font-bold" style={{ color: 'var(--color-primary)' }}>
                      {formatCurrency(service.price)}
                    </p>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => openEdit(service)}
                      className="btn-secondary flex-1 py-1.5 text-xs"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    {deleteConfirm === service.id ? (
                      <div className="flex flex-1 gap-1">
                        <button
                          onClick={() => handleDelete(service.id)}
                          className="flex-1 rounded-lg bg-error py-1.5 text-xs font-medium text-white"
                        >
                          Yes
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(null)}
                          className="flex-1 rounded-lg border py-1.5 text-xs"
                          style={{ borderColor: 'var(--color-border)' }}
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setDeleteConfirm(service.id)}
                        className="btn-danger flex-1 py-1.5 text-xs"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(30,27,74,0.5)', backdropFilter: 'blur(4px)' }}
          onClick={(e) => e.target === e.currentTarget && setShowModal(false)}
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>
                {editingService ? 'Edit Service' : 'Add Service'}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border transition-colors"
                style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-secondary)' }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                  Service Name <span className="text-error">*</span>
                </label>
                <input
                  className="input-field"
                  placeholder="e.g. Hair Color"
                  value={form.name}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, name: e.target.value }));
                    setFormErrors((err) => ({ ...err, name: '' }));
                  }}
                />
                {formErrors.name && <p className="mt-1 text-xs text-error">{formErrors.name}</p>}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                    Category
                  </label>
                  <select
                    className="input-field"
                    value={form.category}
                    onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  >
                    {SERVICE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                    Price (₹) <span className="text-error">*</span>
                  </label>
                  <input
                    type="number"
                    min={0}
                    className="input-field"
                    placeholder="0"
                    value={form.price || ''}
                    onChange={(e) => {
                      setForm((f) => ({ ...f, price: parseFloat(e.target.value) || 0 }));
                      setFormErrors((err) => ({ ...err, price: '' }));
                    }}
                  />
                  {formErrors.price && <p className="mt-1 text-xs text-error">{formErrors.price}</p>}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                  Duration (minutes)
                </label>
                <input
                  type="number"
                  min={0}
                  className="input-field"
                  placeholder="30"
                  value={form.duration || ''}
                  onChange={(e) => setForm((f) => ({ ...f, duration: parseInt(e.target.value) || 0 }))}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                  Description (Optional)
                </label>
                <textarea
                  className="input-field resize-none"
                  rows={2}
                  placeholder="Brief description of the service..."
                  value={form.description ?? ''}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                />
              </div>
            </div>

            <div className="mt-5 flex gap-3">
              <button onClick={() => setShowModal(false)} className="btn-secondary flex-1">
                Cancel
              </button>
              <button onClick={handleSave} className="btn-primary flex-1">
                {editingService ? 'Save Changes' : 'Add Service'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
