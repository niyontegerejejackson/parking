import React, { useState, useEffect } from 'react';
import { getRecords, createPayment, getPayments } from '../services/api';

const RATE_PER_HOUR = 500; // RWF

function calcFee(entryTime, exitTime, durationMinutes = null) {
  if (durationMinutes) {
    // Use duration if provided (more accurate)
    const hoursParked = Math.max(1, Math.ceil(durationMinutes / 60));
    return hoursParked * RATE_PER_HOUR;
  }
  if (!entryTime || !exitTime) return 0;
  const ms = new Date(exitTime) - new Date(entryTime);
  const minutes = Math.ceil(ms / (1000 * 60));
  const hoursParked = Math.max(1, Math.ceil(minutes / 60));
  return hoursParked * RATE_PER_HOUR;
}

export default function BillReport() {
  const [completed, setCompleted] = useState([]);
  const [paid, setPaid]           = useState(new Set());
  const [success, setSuccess]     = useState('');
  const [error, setError]         = useState('');
  const [fetching, setFetching]   = useState(true);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setFetching(true);
    try {
      const [recRes, payRes] = await Promise.all([getRecords('Completed'), getPayments()]);
      setCompleted(recRes.data);
      const paidIds = new Set(payRes.data.map(p => p.recordId?._id || p.recordId));
      setPaid(paidIds);
    } catch { setError('Failed to load billing data'); }
    finally { setFetching(false); }
  };

  const handlePay = async (record) => {
    const fee = calcFee(record.entryTime, record.exitTime, record.duration);
    if (!window.confirm(`Charge ${fee.toLocaleString()} RWF for ${record.carId?.plateNumber}?`)) return;
    try {
      await createPayment({ recordId: record._id, amountPaid: fee, ratePerHour: RATE_PER_HOUR });
      setSuccess(`Payment of ${fee.toLocaleString()} RWF recorded!`);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Error recording payment');
    }
  };

  const unpaid = completed.filter(r => !paid.has(r._id));
  const paidList = completed.filter(r => paid.has(r._id));

  const formatDuration = (min) => {
    if (!min) return '—';
    const h = Math.floor(min / 60);
    const m = min % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-white mb-1">Billing</h1>
        <p className="text-gray-400 text-sm">Process payments — Rate: {RATE_PER_HOUR.toLocaleString()} RWF / hour (min 1 hr)</p>
      </div>

      {error   && <div className="alert-error mb-4">{error}</div>}
      {success && <div className="alert-success mb-4">{success}</div>}

      {/* Unpaid sessions */}
      <div className="card overflow-hidden mb-6">
        <div className="p-5 border-b border-dark-600 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-white">
            Pending Payment
            <span className="ml-2 px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 text-xs font-mono">
              {unpaid.length}
            </span>
          </h2>
        </div>
        {fetching ? (
          <div className="p-12 text-center text-gray-500 text-sm">Loading…</div>
        ) : unpaid.length === 0 ? (
          <div className="p-10 text-center">
            <div className="text-4xl mb-3">✅</div>
            <p className="text-gray-500 text-sm">All completed sessions are paid</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="table-head">Car</th>
                  <th className="table-head">Slot</th>
                  <th className="table-head">Entry</th>
                  <th className="table-head">Exit</th>
                  <th className="table-head">Duration</th>
                  <th className="table-head">Fee (RWF)</th>
                  <th className="table-head">Action</th>
                </tr>
              </thead>
              <tbody>
                {unpaid.map(rec => {
                  const fee = calcFee(rec.entryTime, rec.exitTime, rec.duration);
                  return (
                    <tr key={rec._id} className="hover:bg-dark-700/50 transition-colors">
                      <td className="table-cell">
                        <div className="font-mono text-brand-400 text-xs font-medium">
                          {rec.carId?.plateNumber}
                        </div>
                        <div className="text-xs text-gray-500">{rec.carId?.driverName}</div>
                      </td>
                      <td className="table-cell font-mono text-xs">Slot {rec.slotId?.slotNumber}</td>
                      <td className="table-cell text-xs text-gray-400">
                        {new Date(rec.entryTime).toLocaleString()}
                      </td>
                      <td className="table-cell text-xs text-gray-400">
                        {rec.exitTime ? new Date(rec.exitTime).toLocaleString() : '—'}
                      </td>
                      <td className="table-cell font-mono text-xs">{formatDuration(rec.duration)}</td>
                      <td className="table-cell">
                        <span className="font-display font-bold text-amber-400">
                          {fee.toLocaleString()}
                        </span>
                      </td>
                      <td className="table-cell">
                        <button
                          onClick={() => handlePay(rec)}
                          className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-brand-500 hover:bg-brand-600 text-dark-900 transition-colors"
                        >
                          Pay
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Paid sessions */}
      <div className="card overflow-hidden">
        <div className="p-5 border-b border-dark-600">
          <h2 className="font-display text-lg font-semibold text-white">
            Paid Sessions
            <span className="ml-2 px-2 py-0.5 rounded-full bg-brand-500/10 text-brand-400 text-xs font-mono">
              {paidList.length}
            </span>
          </h2>
        </div>
        {paidList.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-gray-500 text-sm">No paid sessions yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="table-head">Car</th>
                  <th className="table-head">Slot</th>
                  <th className="table-head">Duration</th>
                  <th className="table-head">Amount (RWF)</th>
                  <th className="table-head">Status</th>
                </tr>
              </thead>
              <tbody>
                {paidList.map(rec => (
                  <tr key={rec._id} className="hover:bg-dark-700/50 transition-colors">
                    <td className="table-cell">
                      <div className="font-mono text-xs text-gray-400">{rec.carId?.plateNumber}</div>
                      <div className="text-xs text-gray-500">{rec.carId?.driverName}</div>
                    </td>
                    <td className="table-cell font-mono text-xs text-gray-400">Slot {rec.slotId?.slotNumber}</td>
                    <td className="table-cell font-mono text-xs text-gray-400">{formatDuration(rec.duration)}</td>
                    <td className="table-cell">
                      <span className="font-display font-bold text-brand-400">
                        {calcFee(rec.entryTime, rec.exitTime, rec.duration).toLocaleString()}
                      </span>
                    </td>
                    <td className="table-cell">
                      <span className="badge-available">Paid</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
