import React, { useState } from 'react';
export default function CreateOffer() {
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [amount, setAmount] = useState(0);
  const token = localStorage.getItem('token') || '';
  async function submit(e:any) {
    e.preventDefault();
    const res = await fetch('/api/client/offers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ title, description: desc, amount })
    });
    const data = await res.json();
    if (res.ok) {
      alert('Offer created');
    } else {
      alert(data.message || 'Error');
    }
  }
  return (
    <form onSubmit={submit}>
      <input placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} />
      <textarea placeholder="Description" value={desc} onChange={e=>setDesc(e.target.value)} />
      <input type="number" value={amount} onChange={e=>setAmount(parseInt(e.target.value||'0'))} />
      <button type="submit">Create Offer</button>
    </form>
  );
}
