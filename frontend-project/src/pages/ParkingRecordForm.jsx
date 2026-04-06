import React, { useState, useEffect } from 'react';
import { getRecords, createRecord, exitRecord, editRecord, deleteRecord, getCars, getSlots } from '../services/api';

export default function ParkingRecordForm() {
  const [records, setRecords]   = useState([]);
  const [cars, setCars]         = useState([]);
  const [slots, setSlots]       = useState([]);
  const [form, setForm]         = useState({ carId: '', slotId: '' });
  const [editingRecord, setEditingRecord] = useState(null);
  const [editForm, setEditForm] = useState({ entryTime: '', exitTime: '' });
  const [error, setError]       = useState('');
  const [success, setSuccess]   = useState('');
  const [loading, setLoading]   = useState(false);
  const [fetching, setFetching] = useState(true);
  const [tab, setTab]           = useState('active'); // 'active' | 'all'

  useEffect(() => { loadAll(); }, []);

  const loadAll = async () => {
    setFetching(true);
    try {
      const [recRes, carRes, slotRes] = await Promise.all([
        getRecords(), getCars(), getSlots()
      ]);
      setRecords(recRes.data);
      setCars(carRes.data);
      setSlots(slotRes.data);
    } catch { setError('Failed to load data'); }
    finally { setFetching(false); }
  };

  const onChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  const onEditChange = (e) => setEditForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleEntry = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (!form.carId || !form.slotId) return setError('Select car and slot');
    setLoading(true);
    try {
      await createRecord(form);
      setSuccess('Car entry recorded!');
      setForm({ carId: '', slotId: '' });
      loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Error recording entry');
    } finally { setLoading(false); }
  };

  const handleExit = async (id) => {
    if (!window.confirm('Record car exit?')) return;
    try {
      const response = await exitRecord(id);
      const payment = response.data.payment;
      setSuccess(`Car exit recorded! Payment: ${payment?.amountToPay || 0} RWF (${payment?.hoursParked || 0} hours)`);
      loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Error recording exit');
    }
  };

  const startEdit = (record) => {
    setEditingRecord(record._id);
    setEditForm({
      entryTime: record.entryTime ? new Date(record.entryTime).toISOString().slice(0, 16) : '',
      exitTime: record.exitTime ? new Date(record.exitTime).toISOString().slice(0, 16) : ''
    });
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await editRecord(editingRecord, editForm);
      setSuccess('Record updated successfully!');
      setEditingRecord(null);
      setEditForm({ entryTime: '', exitTime: '' });
      loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Error updating record');
    } finally {
      setLoading(false);
    }
  };

  const cancelEdit = () => {
    setEditingRecord(null);
    setEditForm({ entryTime: '', exitTime: '' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this record?')) return;
    try {
      await deleteRecord(id);
      loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Error deleting record');
    }
  };

  const availableSlots = slots.filter(s => s.slotStatus === 'Available');
  const displayed = tab === 'active'
    ? records.filter(r => r.status === 'Active')
    : records;

  const formatDuration = (min) => {
    if (!min) return '—';
    const h = Math.floor(min / 60);
    const m = min % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  const calculatePayment = (durationMinutes) => {
    if (!durationMinutes) return 0;
    const ratePerHour = 500;
    const hoursParked = Math.max(1, Math.ceil(durationMinutes / 60));
    return hoursParked * ratePerHour;
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-white mb-1">Parking Records</h1>
        <p className="text-gray-400 text-sm">Record vehicle entry and exit</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Entry Form */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24">
            <h2 className="font-display text-lg font-semibold text-white mb-5">🚘 Record Entry</h2>
            <div className="mb-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
              <p className="text-xs text-blue-400">💰 Parking Rate: 500 RWF/hour (minimum 1 hour)</p>
            </div>
            <form onSubmit={handleEntry} className="space-y-4">
              <div>
                <label className="label">Select Car</label>
                <select name="carId" value={form.carId} onChange={onChange} className="input">
                  <option value="">— Choose car —</option>
                  {cars.map(car => (
                    <option key={car._id} value={car._id}>
                      {car.plateNumber} — {car.driverName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Available Slot</label>
                <select name="slotId" value={form.slotId} onChange={onChange} className="input">
                  <option value="">— Choose slot —</option>
                  {availableSlots.map(slot => (
                    <option key={slot._id} value={slot._id}>Slot {slot.slotNumber}</option>
                  ))}
                </select>
                {availableSlots.length === 0 && (
                  <p className="mt-1.5 text-xs text-red-400">No available slots</p>
                )}
              </div>

              {error   && <div className="alert-error">{error}</div>}
              {success && <div className="alert-success">{success}</div>}

              <button type="submit" disabled={loading || availableSlots.length === 0}
                className="btn-primary w-full">
                {loading ? 'Recording…' : 'Record Entry'}
              </button>
            </form>
          </div>
        </div>

        {/* Records Table */}
        <div className="lg:col-span-2">
          <div className="card overflow-hidden">
            <div className="p-5 border-b border-dark-600 flex items-center justify-between">
              <div className="flex gap-2">
                {['active', 'all'].map(t => (
                  <button key={t} onClick={() => setTab(t)}
                    className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors capitalize ${
                      tab === t
                        ? 'bg-brand-500/15 text-brand-400'
                        : 'text-gray-400 hover:text-gray-200'
                    }`}
                  >
                    {t === 'active' ? 'Active' : 'All Records'}
                    <span className="ml-1.5 text-xs opacity-60">
                      {t === 'active'
                        ? records.filter(r => r.status === 'Active').length
                        : records.length}
                    </span>
                  </button>
                ))}
              </div>
              <button onClick={loadAll} className="btn-secondary !py-1.5 !px-3 text-xs">Refresh</button>
            </div>

            {fetching ? (
              <div className="p-12 text-center text-gray-500 text-sm">Loading…</div>
            ) : displayed.length === 0 ? (
              <div className="p-12 text-center">
                <div className="text-4xl mb-3">📋</div>
                <p className="text-gray-500 text-sm">No records found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr>
                      <th className="table-head">Car</th>
                      <th className="table-head">Slot</th>
                      <th className="table-head">Entry</th>
                      <th className="table-head">Duration</th>
                      <th className="table-head">Payment</th>
                      <th className="table-head">Status</th>
                      <th className="table-head">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayed.map(rec => (
                      <tr key={rec._id} className="hover:bg-dark-700/50 transition-colors">
                        <td className="table-cell">
                          <div>
                            <div className="font-mono text-brand-400 text-xs font-medium">
                              {rec.carId?.plateNumber || '—'}
                            </div>
                            <div className="text-xs text-gray-500">{rec.carId?.driverName}</div>
                          </div>
                        </td>
                        <td className="table-cell font-mono text-xs text-white">
                          Slot {rec.slotId?.slotNumber || '—'}
                        </td>
                        <td className="table-cell text-xs text-gray-400">
                          {editingRecord === rec._id ? (
                            <input
                              type="datetime-local"
                              name="entryTime"
                              value={editForm.entryTime}
                              onChange={onEditChange}
                              className="input !py-1 !px-2 text-xs w-40"
                            />
                          ) : (
                            new Date(rec.entryTime).toLocaleString()
                          )}
                        </td>
                        <td className="table-cell font-mono text-xs">
                          {editingRecord === rec._id ? (
                            <input
                              type="datetime-local"
                              name="exitTime"
                              value={editForm.exitTime}
                              onChange={onEditChange}
                              className="input !py-1 !px-2 text-xs w-40"
                              placeholder="Exit time"
                            />
                          ) : rec.status === 'Active' ? (
                            <span className="text-amber-400">In progress</span>
                          ) : (
                            formatDuration(rec.duration)
                          )}
                        </td>
                        <td className="table-cell font-mono text-xs">
                          {rec.status === 'Active' ? (
                            <span className="text-gray-500">—</span>
                          ) : (
                            <span className="text-green-400">{calculatePayment(rec.duration)} RWF</span>
                          )}
                        </td>
                        <td className="table-cell">
                          {rec.status === 'Active'
                            ? <span className="badge-active"><span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />Active</span>
                            : <span className="badge-completed">Completed</span>
                          }
                        </td>
                        <td className="table-cell">
                          <div className="flex gap-2">
                            {editingRecord === rec._id ? (
                              <>
                                <button
                                  onClick={handleEdit}
                                  disabled={loading}
                                  className="px-3 py-1 rounded-lg text-xs font-medium bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500/20 transition-colors"
                                >
                                  Save
                                </button>
                                <button
                                  onClick={cancelEdit}
                                  className="px-3 py-1 rounded-lg text-xs font-medium bg-gray-500/10 text-gray-400 border border-gray-500/20 hover:bg-gray-500/20 transition-colors"
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <>
                                {rec.status === 'Active' && (
                                  <button
                                    onClick={() => handleExit(rec._id)}
                                    className="px-3 py-1 rounded-lg text-xs font-medium bg-brand-500/10 text-brand-400 border border-brand-500/20 hover:bg-brand-500/20 transition-colors"
                                  >
                                    Exit
                                  </button>
                                )}
                                <button
                                  onClick={() => startEdit(rec)}
                                  className="px-3 py-1 rounded-lg text-xs font-medium bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 hover:bg-yellow-500/20 transition-colors"
                                >
                                  Edit
                                </button>
                                <button onClick={() => handleDelete(rec._id)} className="btn-danger">Del</button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
