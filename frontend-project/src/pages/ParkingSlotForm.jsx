import React, { useState, useEffect } from 'react';
import { getSlots, createSlot, updateSlot, deleteSlot } from '../services/api';

const EMPTY = { slotNumber: '', slotStatus: 'Available' };

export default function ParkingSlotForm() {
  const [slots, setSlots]       = useState([]);
  const [form, setForm]         = useState(EMPTY);
  const [editingId, setEditing] = useState(null);
  const [error, setError]       = useState('');
  const [success, setSuccess]   = useState('');
  const [loading, setLoading]   = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => { loadSlots(); }, []);

  const loadSlots = async () => {
    setFetching(true);
    try {
      const res = await getSlots();
      setSlots(res.data);
    } catch { setError('Failed to load slots'); }
    finally { setFetching(false); }
  };

  const onChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (!form.slotNumber) return setError('Slot number is required');
    setLoading(true);
    try {
      if (editingId) {
        await updateSlot(editingId, form);
        setSuccess('Slot updated!');
        setEditing(null);
      } else {
        await createSlot({ ...form, slotNumber: Number(form.slotNumber) });
        setSuccess('Slot created!');
      }
      setForm(EMPTY);
      loadSlots();
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving slot');
    } finally { setLoading(false); }
  };

  const handleEdit = (slot) => {
    setForm({ slotNumber: slot.slotNumber, slotStatus: slot.slotStatus });
    setEditing(slot._id);
    setError(''); setSuccess('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this slot?')) return;
    try {
      await deleteSlot(id);
      setSuccess('Slot deleted');
      loadSlots();
    } catch (err) {
      setError(err.response?.data?.message || 'Error deleting slot');
    }
  };

  const available = slots.filter(s => s.slotStatus === 'Available').length;
  const occupied  = slots.filter(s => s.slotStatus === 'Occupied').length;

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-white mb-1">Parking Slots</h1>
        <p className="text-gray-400 text-sm">Manage parking space availability</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="stat-card">
          <span className="text-2xl font-display font-bold text-white">{slots.length}</span>
          <span className="text-xs text-gray-400">Total Slots</span>
        </div>
        <div className="stat-card">
          <span className="text-2xl font-display font-bold text-brand-400">{available}</span>
          <span className="text-xs text-gray-400">Available</span>
        </div>
        <div className="stat-card">
          <span className="text-2xl font-display font-bold text-red-400">{occupied}</span>
          <span className="text-xs text-gray-400">Occupied</span>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24">
            <h2 className="font-display text-lg font-semibold text-white mb-5">
              {editingId ? '✏️ Edit Slot' : '➕ Add Slot'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Slot Number</label>
                <input
                  type="number" name="slotNumber" value={form.slotNumber}
                  onChange={onChange} className="input" placeholder="e.g. 1" min="1"
                  disabled={!!editingId}
                />
              </div>
              <div>
                <label className="label">Status</label>
                <select name="slotStatus" value={form.slotStatus} onChange={onChange} className="input">
                  <option value="Available">Available</option>
                  <option value="Occupied">Occupied</option>
                </select>
              </div>

              {error   && <div className="alert-error">{error}</div>}
              {success && <div className="alert-success">{success}</div>}

              <div className="flex gap-3">
                <button type="submit" disabled={loading} className="btn-primary flex-1">
                  {loading ? 'Saving…' : editingId ? 'Update' : 'Add Slot'}
                </button>
                {editingId && (
                  <button type="button" onClick={() => { setEditing(null); setForm(EMPTY); }}
                    className="btn-secondary">Cancel</button>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* Grid of slots */}
        <div className="lg:col-span-2">
          <div className="card overflow-hidden">
            <div className="p-5 border-b border-dark-600">
              <h2 className="font-display text-lg font-semibold text-white">Slot Overview</h2>
            </div>
            {fetching ? (
              <div className="p-12 text-center text-gray-500 text-sm">Loading…</div>
            ) : slots.length === 0 ? (
              <div className="p-12 text-center">
                <div className="text-4xl mb-3">🅿️</div>
                <p className="text-gray-500 text-sm">No slots added yet</p>
              </div>
            ) : (
              <>
                {/* Visual grid */}
                <div className="p-5 grid grid-cols-4 sm:grid-cols-6 gap-3 border-b border-dark-600">
                  {slots.map(slot => (
                    <div
                      key={slot._id}
                      title={`Slot ${slot.slotNumber} — ${slot.slotStatus}`}
                      className={`aspect-square rounded-xl flex items-center justify-center text-xs font-mono font-bold cursor-pointer transition-all border ${
                        slot.slotStatus === 'Available'
                          ? 'bg-brand-500/10 border-brand-500/30 text-brand-400 hover:bg-brand-500/20'
                          : 'bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20'
                      }`}
                      onClick={() => handleEdit(slot)}
                    >
                      {slot.slotNumber}
                    </div>
                  ))}
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr>
                        <th className="table-head">Slot #</th>
                        <th className="table-head">Status</th>
                        <th className="table-head">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {slots.map(slot => (
                        <tr key={slot._id} className="hover:bg-dark-700/50 transition-colors">
                          <td className="table-cell font-mono text-white font-medium">
                            Slot {slot.slotNumber}
                          </td>
                          <td className="table-cell">
                            {slot.slotStatus === 'Available'
                              ? <span className="badge-available"><span className="w-1.5 h-1.5 rounded-full bg-brand-400" />Available</span>
                              : <span className="badge-occupied"><span className="w-1.5 h-1.5 rounded-full bg-red-400" />Occupied</span>
                            }
                          </td>
                          <td className="table-cell">
                            <div className="flex gap-2">
                              <button onClick={() => handleEdit(slot)} className="btn-warning">Edit</button>
                              <button onClick={() => handleDelete(slot._id)} className="btn-danger">Delete</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
