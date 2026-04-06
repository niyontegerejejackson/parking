import React, { useState, useEffect } from 'react';
import { getCars, createCar, updateCar, deleteCar } from '../services/api';

const EMPTY = { plateNumber: '', driverName: '', phoneNumber: '' };

export default function CarForm() {
  const [cars, setCars]         = useState([]);
  const [form, setForm]         = useState(EMPTY);
  const [editingId, setEditing] = useState(null);
  const [search, setSearch]     = useState('');
  const [error, setError]       = useState('');
  const [success, setSuccess]   = useState('');
  const [loading, setLoading]   = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => { loadCars(); }, []);

  const loadCars = async (q = '') => {
    setFetching(true);
    try {
      const res = await getCars(q);
      setCars(res.data);
    } catch { setError('Failed to load cars'); }
    finally { setFetching(false); }
  };

  const onChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    setLoading(true);
    try {
      if (editingId) {
        await updateCar(editingId, form);
        setSuccess('Car updated successfully!');
        setEditing(null);
      } else {
        await createCar(form);
        setSuccess('Car registered successfully!');
      }
      setForm(EMPTY);
      loadCars(search);
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving car');
    } finally { setLoading(false); }
  };

  const handleEdit = (car) => {
    setForm({ plateNumber: car.plateNumber, driverName: car.driverName, phoneNumber: car.phoneNumber });
    setEditing(car._id);
    setError(''); setSuccess('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this car?')) return;
    try {
      await deleteCar(id);
      setSuccess('Car deleted');
      loadCars(search);
    } catch (err) {
      setError(err.response?.data?.message || 'Error deleting car');
    }
  };

  const handleSearch = (e) => {
    setSearch(e.target.value);
    loadCars(e.target.value);
  };

  const cancelEdit = () => { setEditing(null); setForm(EMPTY); setError(''); };

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-white mb-1">Car Management</h1>
        <p className="text-gray-400 text-sm">Register and manage vehicles in the system</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* ── Form ── */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24">
            <h2 className="font-display text-lg font-semibold text-white mb-5">
              {editingId ? '✏️ Edit Car' : '➕ Register Car'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Plate Number</label>
                <input name="plateNumber" value={form.plateNumber} onChange={onChange}
                  className="input" placeholder="e.g. RAB 123 A" />
              </div>
              <div>
                <label className="label">Driver Name</label>
                <input name="driverName" value={form.driverName} onChange={onChange}
                  className="input" placeholder="Full name" />
              </div>
              <div>
                <label className="label">Phone Number</label>
                <input name="phoneNumber" value={form.phoneNumber} onChange={onChange}
                  className="input" placeholder="10 digits" maxLength={10} />
              </div>

              {error   && <div className="alert-error">{error}</div>}
              {success && <div className="alert-success">{success}</div>}

              <div className="flex gap-3 pt-1">
                <button type="submit" disabled={loading} className="btn-primary flex-1">
                  {loading ? 'Saving…' : editingId ? 'Update' : 'Register'}
                </button>
                {editingId && (
                  <button type="button" onClick={cancelEdit} className="btn-secondary">
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* ── Table ── */}
        <div className="lg:col-span-2">
          <div className="card overflow-hidden">
            <div className="p-5 border-b border-dark-600 flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-semibold text-white">
                Registered Cars
                <span className="ml-2 px-2 py-0.5 rounded-full bg-dark-600 text-gray-400 text-xs font-mono">
                  {cars.length}
                </span>
              </h2>
              <input
                value={search} onChange={handleSearch}
                className="input max-w-xs !py-2 !text-xs"
                placeholder="Search plate or driver…"
              />
            </div>

            {fetching ? (
              <div className="p-12 text-center text-gray-500 text-sm">Loading…</div>
            ) : cars.length === 0 ? (
              <div className="p-12 text-center">
                <div className="text-4xl mb-3">🚗</div>
                <p className="text-gray-500 text-sm">No cars found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr>
                      <th className="table-head">Plate</th>
                      <th className="table-head">Driver</th>
                      <th className="table-head">Phone</th>
                      <th className="table-head">Registered</th>
                      <th className="table-head">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cars.map(car => (
                      <tr key={car._id} className="hover:bg-dark-700/50 transition-colors">
                        <td className="table-cell">
                          <span className="font-mono text-brand-400 text-xs font-medium">
                            {car.plateNumber}
                          </span>
                        </td>
                        <td className="table-cell font-medium text-white">{car.driverName}</td>
                        <td className="table-cell font-mono text-xs">{car.phoneNumber}</td>
                        <td className="table-cell text-xs text-gray-500">
                          {new Date(car.createdAt).toLocaleDateString()}
                        </td>
                        <td className="table-cell">
                          <div className="flex gap-2">
                            <button onClick={() => handleEdit(car)} className="btn-warning">Edit</button>
                            <button onClick={() => handleDelete(car._id)} className="btn-danger">Delete</button>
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
