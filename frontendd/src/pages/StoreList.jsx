import React, { useEffect, useState } from 'react';
import api from '../api';

export default function StoreList() {
  const [stores, setStores] = useState([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(false);

  async function fetchStores() {
    try {
      setLoading(true);
      const res = await api.get('/stores', { params: { q } });
      setStores(res.data.stores || []);
    } catch (err) {
      console.error(err);
      alert('Failed to fetch stores');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchStores(); }, []);

  async function submitRating(storeId, rating) {
    try {
      await api.post(`/stores/${storeId}/rate`, { rating });
      fetchStores();
    } catch (err) {
      alert(err.response?.data?.message || 'Rating failed');
    }
  }

  return (
    <div>
      <div className="mb-4 flex gap-2">
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search stores..." className="flex-1 p-2 border rounded" />
        <button onClick={fetchStores} className="px-4 bg-blue-600 text-white rounded">Search</button>
      </div>

      {loading ? <div>Loading…</div> : (
        <div className="grid gap-4">
          {stores.length === 0 && <div className="text-gray-600">No stores yet.</div>}
          {stores.map(s => (
            <div key={s.id} className="bg-white p-4 rounded shadow flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold">{s.name}</h3>
                <div className="text-sm text-gray-600">{s.address}</div>
                <div className="mt-2 text-sm">Average rating: <span className="font-bold">{s.avgRating}</span></div>
                <div className="text-sm">Your rating: <span className="font-semibold">{s.userRating ?? '—'}</span></div>
              </div>

              <div className="flex flex-col items-end gap-2">
                <select defaultValue={s.userRating ?? ''} onChange={(e) => submitRating(s.id, parseInt(e.target.value))} className="p-2 border rounded">
                  <option value="">Rate</option>
                  {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
                <button onClick={() => window.alert('Owner/Admin dashboards available in backend endpoints')} className="text-xs text-gray-500">More (backend)</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
