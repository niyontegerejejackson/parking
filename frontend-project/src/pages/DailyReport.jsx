import React, { useState, useEffect } from 'react';
import { getDailyReport } from '../services/api';

export default function DailyReport() {
  const today = new Date().toISOString().split('T')[0];
  const [date, setDate]         = useState(today);
  const [data, setData]         = useState({ payments: [], totalRevenue: 0, totalCars: 0, avgFee: 0 });
  const [fetching, setFetching] = useState(false);
  const [error, setError]       = useState('');

  useEffect(() => { loadReport(date); }, [date]);

  const loadReport = async (d) => {
    setFetching(true); setError('');
    try {
      const res = await getDailyReport(d);
      setData(res.data);
    } catch { setError('Failed to load report'); }
    finally { setFetching(false); }
  };

  const formatDuration = (min) => {
    if (!min) return '—';
    const h = Math.floor(min / 60);
    const m = min % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  const isToday = date === today;

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 animate-fade-in">
      {/* Header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-white mb-1">Daily Report</h1>
          <p className="text-gray-400 text-sm">
            {isToday ? "Today's" : new Date(date).toLocaleDateString('en-RW', { dateStyle: 'long' })} parking summary
          </p>
        </div>
        <div>
          <label className="label">Select Date</label>
          <input
            type="date"
            value={date}
            max={today}
            onChange={e => setDate(e.target.value)}
            className="input !w-auto"
          />
        </div>
      </div>

      {error && <div className="alert-error mb-6">{error}</div>}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="stat-card">
          <span className="text-xs text-gray-400 uppercase tracking-wider mb-1">Total Transactions</span>
          <span className="font-display text-4xl font-bold text-white">{data.totalCars}</span>
          <span className="text-xs text-gray-500">vehicles processed</span>
        </div>
        <div className="stat-card border-brand-500/20">
          <span className="text-xs text-gray-400 uppercase tracking-wider mb-1">Total Revenue</span>
          <span className="font-display text-4xl font-bold text-brand-400">
            {(data.totalRevenue || 0).toLocaleString()}
          </span>
          <span className="text-xs text-gray-500">RWF collected</span>
        </div>
        <div className="stat-card">
          <span className="text-xs text-gray-400 uppercase tracking-wider mb-1">Average Fee</span>
          <span className="font-display text-4xl font-bold text-white">
            {(data.avgFee || 0).toLocaleString()}
          </span>
          <span className="text-xs text-gray-500">RWF per vehicle</span>
        </div>
      </div>

      {/* Revenue bar visualization */}
      {data.payments.length > 0 && (
        <div className="card p-5 mb-6">
          <h3 className="font-display text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
            Revenue Breakdown
          </h3>
          <div className="space-y-2">
            {data.payments.map(pay => {
              const pct = data.totalRevenue > 0
                ? Math.round((pay.amountPaid / data.totalRevenue) * 100)
                : 0;
              return (
                <div key={pay._id} className="flex items-center gap-3">
                  <span className="font-mono text-xs text-gray-400 w-28 shrink-0">
                    {pay.recordId?.carId?.plateNumber || '—'}
                  </span>
                  <div className="flex-1 bg-dark-700 rounded-full h-2 overflow-hidden">
                    <div
                      className="h-full bg-brand-500 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="font-mono text-xs text-brand-400 w-24 text-right shrink-0">
                    {pay.amountPaid.toLocaleString()} RWF
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Transactions table */}
      <div className="card overflow-hidden">
        <div className="p-5 border-b border-dark-600">
          <h2 className="font-display text-lg font-semibold text-white">Transaction Details</h2>
        </div>

        {fetching ? (
          <div className="p-12 text-center text-gray-500 text-sm">Loading report…</div>
        ) : data.payments.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-4xl mb-3">📭</div>
            <p className="text-gray-500 text-sm">No transactions on this date</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="table-head">Car</th>
                  <th className="table-head">Driver</th>
                  <th className="table-head">Slot</th>
                  <th className="table-head">Entry</th>
                  <th className="table-head">Exit</th>
                  <th className="table-head">Duration</th>
                  <th className="table-head">Amount (RWF)</th>
                  <th className="table-head">Paid At</th>
                </tr>
              </thead>
              <tbody>
                {data.payments.map(pay => (
                  <tr key={pay._id} className="hover:bg-dark-700/50 transition-colors">
                    <td className="table-cell">
                      <span className="font-mono text-brand-400 text-xs font-medium">
                        {pay.recordId?.carId?.plateNumber || '—'}
                      </span>
                    </td>
                    <td className="table-cell text-xs text-white">{pay.recordId?.carId?.driverName || '—'}</td>
                    <td className="table-cell font-mono text-xs">Slot {pay.recordId?.slotId?.slotNumber || '—'}</td>
                    <td className="table-cell text-xs text-gray-400">
                      {pay.recordId?.entryTime
                        ? new Date(pay.recordId.entryTime).toLocaleTimeString()
                        : '—'}
                    </td>
                    <td className="table-cell text-xs text-gray-400">
                      {pay.recordId?.exitTime
                        ? new Date(pay.recordId.exitTime).toLocaleTimeString()
                        : '—'}
                    </td>
                    <td className="table-cell font-mono text-xs">
                      {formatDuration(pay.recordId?.duration)}
                    </td>
                    <td className="table-cell">
                      <span className="font-display font-bold text-brand-400">
                        {pay.amountPaid.toLocaleString()}
                      </span>
                    </td>
                    <td className="table-cell text-xs text-gray-500">
                      {new Date(pay.paymentDate).toLocaleTimeString()}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-dark-700/50">
                  <td colSpan={6} className="px-4 py-3 text-sm font-semibold text-white">Total</td>
                  <td className="px-4 py-3">
                    <span className="font-display font-bold text-brand-400 text-base">
                      {(data.totalRevenue || 0).toLocaleString()} RWF
                    </span>
                  </td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      {/* Print button */}
      {data.payments.length > 0 && (
        <div className="mt-6 flex justify-end">
          <button
            onClick={() => window.print()}
            className="btn-secondary flex items-center gap-2"
          >
            🖨️ Print Report
          </button>
        </div>
      )}
    </div>
  );
}
