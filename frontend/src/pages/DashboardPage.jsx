/**
 * DashboardPage — authenticated view showing profile summary + QR code
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import Navbar from '../components/Navbar';
import TagInput from '../components/TagInput';
import toast from 'react-hot-toast';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'];

export default function DashboardPage() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [patient, setPatient] = useState(null);
  const [qrData, setQrData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [form, setForm] = useState(null);

  // ── Fetch profile and QR on mount ─────────────────────────────────────────
  useEffect(() => {
    if (!user?.patientId) {
      navigate('/setup');
      return;
    }
    fetchProfile();
    fetchQR();
  }, []);

  const fetchProfile = async () => {
    try {
      const { data } = await api.get('/patient/profile');
      setPatient(data.patient);
      setForm(buildForm(data.patient));
    } catch (err) {
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const fetchQR = async () => {
    try {
      const { data } = await api.get('/qr/download');
      setQrData(data);
    } catch {
      // QR not yet generated — will be available after profile creation
    }
  };

  const buildForm = (p) => ({
    firstName: p.firstName || '',
    lastName: p.lastName || '',
    age: p.age || '',
    gender: p.gender || '',
    bloodGroup: p.bloodGroup || '',
    allergies: p.allergies || [],
    conditions: p.conditions || [],
    medications: p.medications || [],
    emergencyContacts: p.emergencyContacts?.length
      ? p.emergencyContacts
      : [{ name: '', relationship: '', phone: '' }],
    privateNotes: p.privateNotes || '',
  });

  const setField = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const updateContact = (index, field, value) => {
    const updated = form.emergencyContacts.map((c, i) =>
      i === index ? { ...c, [field]: value } : c
    );
    setField('emergencyContacts', updated);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const validContacts = form.emergencyContacts.filter(c => c.name && c.phone);
      const { data } = await api.put('/patient/profile', {
        ...form,
        age: Number(form.age),
        emergencyContacts: validContacts,
      });
      setPatient(data.patient);
      setForm(buildForm(data.patient));
      setEditing(false);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save changes');
    } finally {
      setSaving(false);
    }
  };

  const handleRegenerateQR = async () => {
    if (!confirm('Regenerating the QR will invalidate your old QR code. Continue?')) return;
    setRegenerating(true);
    try {
      const { data } = await api.post('/qr/generate');
      setQrData({ qrCodeUrl: data.qrCodeUrl, scanUrl: data.scanUrl, generatedAt: data.generatedAt });
      toast.success('New QR code generated!');
    } catch {
      toast.error('Failed to regenerate QR code');
    } finally {
      setRegenerating(false);
    }
  };

  const downloadQR = () => {
    if (!qrData?.qrCodeUrl) return;
    const link = document.createElement('a');
    link.download = `medqr-${patient?.firstName || 'card'}.png`;
    link.href = qrData.qrCodeUrl;
    link.click();
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh' }}>
        <Navbar />
        <div className="loading-center"><div className="spinner" /></div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--slate-50)' }}>
      <Navbar />
      <div className="container" style={{ padding: '2rem 1.25rem' }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <h1 style={{ marginBottom: '0.25rem' }}>
              {patient?.firstName} {patient?.lastName}
            </h1>
            <p style={{ fontSize: '0.9rem' }}>
              Age {patient?.age} · Blood group: <strong style={{ color: 'var(--red)' }}>{patient?.bloodGroup}</strong>
            </p>
          </div>
          {!editing && (
            <button className="btn btn--ghost" onClick={() => setEditing(true)}>
              ✏️ Edit Profile
            </button>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '1.5rem', alignItems: 'start' }}>
          <div style={{ minWidth: 0 }}>

            {/* ── VIEW MODE ──────────────────────────────────────────────── */}
            {!editing && (
              <>
                <div className="card" style={{ marginBottom: '1.25rem' }}>
                  <h3 style={{ marginBottom: '1rem' }}>Medical Summary</h3>
                  <InfoRow label="Blood Group">
                    <span className="tag tag--red" style={{ fontSize: '0.95rem', fontWeight: 700 }}>
                      {patient?.bloodGroup}
                    </span>
                  </InfoRow>
                  <InfoRow label="Allergies">
                    {patient?.allergies?.length
                      ? patient.allergies.map(a => <span key={a} className="tag tag--red">{a}</span>)
                      : <span style={{ color: 'var(--slate-400)', fontSize: '0.9rem' }}>None recorded</span>}
                  </InfoRow>
                  <InfoRow label="Conditions">
                    {patient?.conditions?.length
                      ? patient.conditions.map(c => <span key={c} className="tag tag--amber">{c}</span>)
                      : <span style={{ color: 'var(--slate-400)', fontSize: '0.9rem' }}>None recorded</span>}
                  </InfoRow>
                  <InfoRow label="Medications">
                    {patient?.medications?.length
                      ? patient.medications.map(m => <span key={m} className="tag tag--teal">{m}</span>)
                      : <span style={{ color: 'var(--slate-400)', fontSize: '0.9rem' }}>None recorded</span>}
                  </InfoRow>
                </div>

                {/* Emergency Contacts */}
                {patient?.emergencyContacts?.length > 0 && (
                  <div className="card" style={{ marginBottom: '1.25rem' }}>
                    <h3 style={{ marginBottom: '1rem' }}>Emergency Contacts</h3>
                    {patient.emergencyContacts.map((c, i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.625rem 0', borderBottom: i < patient.emergencyContacts.length - 1 ? '1px solid var(--slate-100)' : 'none' }}>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{c.name}</div>
                          {c.relationship && <div style={{ fontSize: '0.8rem', color: 'var(--slate-500)' }}>{c.relationship}</div>}
                        </div>
                        <a href={`tel:${c.phone}`} style={{ fontSize: '0.9rem', color: 'var(--teal)', fontWeight: 500, textDecoration: 'none' }}>
                          📞 {c.phone}
                        </a>
                      </div>
                    ))}
                  </div>
                )}

                {/* Private Notes */}
                {patient?.privateNotes && (
                  <div className="card" style={{ marginBottom: '1.25rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                      <h3>Private Notes</h3>
                      <span style={{ fontSize: '0.75rem', color: 'var(--slate-400)', background: 'var(--slate-100)', padding: '0.1rem 0.5rem', borderRadius: 100 }}>🔒 Not public</span>
                    </div>
                    <p style={{ fontSize: '0.9rem', color: 'var(--slate-600)', whiteSpace: 'pre-wrap' }}>
                      {patient.privateNotes}
                    </p>
                  </div>
                )}
              </>
            )}

            {/* ── EDIT MODE ──────────────────────────────────────────────── */}
            {editing && (
              <form onSubmit={handleSave}>
                <div className="card" style={{ marginBottom: '1.25rem' }}>
                  <h3 style={{ marginBottom: '1rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--slate-100)' }}>Edit Profile</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
                    <div className="form-group">
                      <label className="form-label">First name</label>
                      <input className="form-input" value={form.firstName} onChange={e => setField('firstName', e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Last name</label>
                      <input className="form-input" value={form.lastName} onChange={e => setField('lastName', e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Age</label>
                      <input className="form-input" type="number" min="0" max="150" value={form.age} onChange={e => setField('age', e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Blood group</label>
                      <select className="form-select" value={form.bloodGroup} onChange={e => setField('bloodGroup', e.target.value)} required>
                        {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg}</option>)}
                      </select>
                    </div>
                  </div>

                  <TagInput label="Allergies" values={form.allergies} onChange={v => setField('allergies', v)} color="red" />
                  <TagInput label="Conditions" values={form.conditions} onChange={v => setField('conditions', v)} color="amber" />
                  <TagInput label="Medications" values={form.medications} onChange={v => setField('medications', v)} color="teal" />

                  <h3 style={{ margin: '1rem 0 0.75rem' }}>Emergency Contacts</h3>
                  {form.emergencyContacts.map((c, i) => (
                    <div key={i} style={{ background: 'var(--slate-50)', borderRadius: 'var(--radius-md)', padding: '0.875rem', marginBottom: '0.75rem', border: '1px solid var(--slate-100)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--slate-500)' }}>Contact {i + 1}</span>
                        {form.emergencyContacts.length > 1 && (
                          <button type="button" onClick={() => setField('emergencyContacts', form.emergencyContacts.filter((_, j) => j !== i))} style={{ background: 'none', border: 'none', color: 'var(--red)', cursor: 'pointer', fontSize: '0.8rem' }}>Remove</button>
                        )}
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 0.75rem' }}>
                        <div className="form-group" style={{ marginBottom: '0.5rem' }}>
                          <label className="form-label">Name</label>
                          <input className="form-input" value={c.name} onChange={e => updateContact(i, 'name', e.target.value)} />
                        </div>
                        <div className="form-group" style={{ marginBottom: '0.5rem' }}>
                          <label className="form-label">Relationship</label>
                          <input className="form-input" value={c.relationship} onChange={e => updateContact(i, 'relationship', e.target.value)} />
                        </div>
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">Phone</label>
                        <input className="form-input" type="tel" value={c.phone} onChange={e => updateContact(i, 'phone', e.target.value)} />
                      </div>
                    </div>
                  ))}
                  {form.emergencyContacts.length < 3 && (
                    <button type="button" className="btn btn--ghost" onClick={() => setField('emergencyContacts', [...form.emergencyContacts, { name: '', relationship: '', phone: '' }])} style={{ fontSize: '0.875rem', marginBottom: '1rem' }}>
                      + Add contact
                    </button>
                  )}

                  <h3 style={{ margin: '0.5rem 0 0.5rem' }}>Private Notes <span style={{ fontWeight: 400, fontSize: '0.8rem', color: 'var(--slate-400)' }}>(not shown publicly)</span></h3>
                  <textarea className="form-textarea" value={form.privateNotes} onChange={e => setField('privateNotes', e.target.value)} maxLength={1000} />
                </div>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button type="submit" className="btn btn--primary" disabled={saving}>
                    {saving ? 'Saving…' : 'Save changes'}
                  </button>
                  <button type="button" className="btn btn--ghost" onClick={() => { setEditing(false); setForm(buildForm(patient)); }}>
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* ── QR Panel (sidebar) ──────────────────────────────────────── */}
          <div style={{ width: 240, flexShrink: 0 }}>
            <div className="card" style={{ textAlign: 'center' }}>
              <h3 style={{ marginBottom: '0.75rem' }}>Your QR Code</h3>
              {qrData?.qrCodeUrl ? (
                <>
                  <img
                    src={qrData.qrCodeUrl}
                    alt="Medical QR Code"
                    style={{ width: '100%', borderRadius: 8, border: '1px solid var(--slate-100)' }}
                  />
                  <p style={{ fontSize: '0.75rem', color: 'var(--slate-400)', margin: '0.5rem 0 0.875rem' }}>
                    Scan to view emergency info
                  </p>
                  <button className="btn btn--primary btn--full" onClick={downloadQR} style={{ marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                    ⬇️ Download
                  </button>
                  <button className="btn btn--ghost btn--full" onClick={handleRegenerateQR} disabled={regenerating} style={{ fontSize: '0.875rem' }}>
                    {regenerating ? 'Generating…' : '🔄 New QR'}
                  </button>
                  <p style={{ fontSize: '0.7rem', color: 'var(--slate-400)', marginTop: '0.75rem' }}>
                    New QR invalidates the old one
                  </p>
                </>
              ) : (
                <div style={{ padding: '1rem 0' }}>
                  <div className="spinner" style={{ margin: '0 auto 0.75rem' }} />
                  <p style={{ fontSize: '0.85rem', color: 'var(--slate-500)' }}>Loading QR…</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Helper component for view-mode rows
function InfoRow({ label, children }) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '0.375rem',
      padding: '0.75rem 0',
      borderBottom: '1px solid var(--slate-50)',
    }}>
      <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--slate-400)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</span>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem' }}>{children}</div>
    </div>
  );
}
