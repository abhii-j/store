import React, { useState } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';

export default function Signup() {
  const [form, setForm] = useState({ name: '', email: '', address: '', password: '' });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  const passwordRegex = /^(?=.{8,16}$)(?=.*[A-Z])(?=.*[\W_]).*$/;

  function onChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError(null);

    // client-side validation to match backend rules
    if (form.name.length < 20 || form.name.length > 60) {
      setError('Name must be between 20 and 60 characters');
      return;
    }
    if (form.address && form.address.length > 400) {
      setError('Address must be at most 400 characters');
      return;
    }
    if (!passwordRegex.test(form.password)) {
      setError('Password must be 8–16 chars, include 1 uppercase and 1 special character');
      return;
    }

    try {
      setLoading(true);
      const res = await api.post('/auth/signup', form);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      nav('/');
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Signup failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto bg-white p-6 rounded shadow">
      <h2 className="text-2xl font-bold mb-4">Create an account</h2>
      {error && <div className="mb-3 p-2 bg-red-100 text-red-700 rounded">{error}</div>}
      <form onSubmit={onSubmit} className="space-y-3">
        <input name="name" value={form.name} onChange={onChange} placeholder="Full name (20–60 chars)" className="w-full p-2 border rounded" />
        <input name="email" value={form.email} onChange={onChange} placeholder="Email" className="w-full p-2 border rounded" />
        <input name="address" value={form.address} onChange={onChange} placeholder="Address (optional)" className="w-full p-2 border rounded" />
        <input type="password" name="password" value={form.password} onChange={onChange} placeholder="Password" className="w-full p-2 border rounded" />
        <div className="flex items-center justify-between">
          <button disabled={loading} className="bg-green-600 text-white px-4 py-2 rounded">
            {loading ? 'Signing up...' : 'Sign up'}
          </button>
        </div>
      </form>
    </div>
  );
}
