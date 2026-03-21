/**
 * ProfileSetupPage — Step 2: fill in medical profile after account creation.
 * Also used for first-time setup when user has no patientId.
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import Navbar from '../components/Navbar';
import TagInput from '../components/TagInput';
import toast from 'react-hot-toast';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'];
const GENDERS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
];

const INITIAL_CONTACT = { name: '', relationship: '', phone: '' };

export default function ProfileSetupPage() {
  const { refreshUser } = useAuth();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    age: '',
    gender: '',
    bloodGroup: '',
    allergies: [],
    conditions: [],
    medications: [],
    emergencyContacts: [{ ...INITIAL_CONTACT }],
    privateNotes: '',
  });

  const setField = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const updateContact = (index, field, value) => {
    const updated = form.emergencyContacts.map((c, i) =>
      i === index ? { ...c, [field]: value } : c
    );
    setField('emergencyContacts', updated);
  };

  const addContact = () => {
    if (form.emergencyContacts.length < 3) {
      setField('emergencyContacts', [...form.emergencyContacts, { ...INITIAL_CONTACT }]);
    }
  };

  const removeContact = (index) => {
    setField('emergencyContacts', form.emergencyContacts.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.firstName || !form.lastName || !form.age || !form.bloodGroup) {
      return setError('Please fill in all required fields (marked with *)');
    }

    // Filter out empty emergency contacts
    const validContacts = form.emergencyContacts.filter(c => c.name && c.phone);

    setSaving(true);
    try {
      await api.post('/patient/profile', {
        ...form,
        age: Number(form.age),
        emergencyContacts: validContacts,
      });

      await refreshUser(); // Update user context with new patientId
      toast.success('Medical profile saved! Your QR code is ready.');
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--slate-50)' }}>
      <Navbar />
      <div className="container--narrow" style={{ padding: '2rem 1.25rem' }}>
        {/* Header */}
        <div style={{ marginBottom: '1.75rem' }}>
          <div style={{
            display: 'inline-block',
            background: 'var(--teal-light)',
            color: 'var(--teal-dark)',
            borderRadius: 100,
            padding: '0.25rem 0.75rem',
            fontSize: '0.8rem',
            fontWeight: 600,
            marginBottom: '0.75rem',
          }}>Step 2 of 2</div>
          <h1 style={{ marginBottom: '0.5rem' }}>Your Medical Profile</h1>
          <p>This information will appear when your QR code is scanned in an emergency.</p>
        </div>

        {error && <div className="alert alert--error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {/* Personal Info */}
          <div className="card" style={{ marginBottom: '1.25rem' }}>
            <h3 style={{ marginBottom: '1rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--slate-100)' }}>
              Personal Information
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
              <div className="form-group">
                <label className="form-label">First name *</label>
                <input className="form-input" value={form.firstName} onChange={e => setField('firstName', e.target.value)} required placeholder="Arjun" />
              </div>
              <div className="form-group">
                <label className="form-label">Last name *</label>
                <input className="form-input" value={form.lastName} onChange={e => setField('lastName', e.target.value)} required placeholder="Sharma" />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
              <div className="form-group">
                <label className="form-label">Age *</label>
                <input className="form-input" type="number" min="0" max="150" value={form.age} onChange={e => setField('age', e.target.value)} required placeholder="32" />
              </div>
              <div className="form-group">
                <label className="form-label">Gender</label>
                <select className="form-select" value={form.gender} onChange={e => setField('gender', e.target.value)}>
                  <option value="">Select…</option>
                  {GENDERS.map(g => <option key={g.value} value={g.value}>{g.label}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Blood group *</label>
              <select className="form-select" value={form.bloodGroup} onChange={e => setField('bloodGroup', e.target.value)} required>
                <option value="">Select blood group…</option>
                {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg}</option>)}
              </select>
            </div>
          </div>

          {/* Medical Info */}
          <div className="card" style={{ marginBottom: '1.25rem' }}>
            <h3 style={{ marginBottom: '1rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--slate-100)' }}>
              Medical Information
            </h3>
            <TagInput
              label="Allergies"
              hint="e.g. Penicillin, Peanuts, Latex"
              values={form.allergies}
              onChange={v => setField('allergies', v)}
              color="red"
            />
            <TagInput
              label="Existing conditions"
              hint="e.g. Type 2 Diabetes, Hypertension, Asthma"
              values={form.conditions}
              onChange={v => setField('conditions', v)}
              color="amber"
            />
            <TagInput
              label="Current medications"
              hint="e.g. Metformin 500mg, Aspirin 75mg"
              values={form.medications}
              onChange={v => setField('medications', v)}
              color="teal"
            />
          </div>

          {/* Emergency Contacts */}
          <div className="card" style={{ marginBottom: '1.25rem' }}>
            <h3 style={{ marginBottom: '1rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--slate-100)' }}>
              Emergency Contacts
            </h3>
            {form.emergencyContacts.map((contact, i) => (
              <div key={i} style={{
                background: 'var(--slate-50)',
                borderRadius: 'var(--radius-md)',
                padding: '1rem',
                marginBottom: '0.875rem',
                border: '1px solid var(--slate-100)',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--slate-500)' }}>
                    Contact {i + 1}
                  </span>
                  {form.emergencyContacts.length > 1 && (
                    <button type="button" onClick={() => removeContact(i)}
                      style={{ background: 'none', border: 'none', color: 'var(--red)', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 500 }}>
                      Remove
                    </button>
                  )}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
                  <div className="form-group" style={{ marginBottom: '0.5rem' }}>
                    <label className="form-label">Name</label>
                    <input className="form-input" value={contact.name} onChange={e => updateContact(i, 'name', e.target.value)} placeholder="Priya Sharma" />
                  </div>
                  <div className="form-group" style={{ marginBottom: '0.5rem' }}>
                    <label className="form-label">Relationship</label>
                    <input className="form-input" value={contact.relationship} onChange={e => updateContact(i, 'relationship', e.target.value)} placeholder="Spouse" />
                  </div>
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Phone number</label>
                  <input className="form-input" type="tel" value={contact.phone} onChange={e => updateContact(i, 'phone', e.target.value)} placeholder="+91 98765 43210" />
                </div>
              </div>
            ))}
            {form.emergencyContacts.length < 3 && (
              <button type="button" className="btn btn--ghost" onClick={addContact} style={{ fontSize: '0.875rem' }}>
                + Add another contact
              </button>
            )}
          </div>

          {/* Private Notes */}
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ marginBottom: '0.375rem' }}>Private Notes</h3>
            <p style={{ fontSize: '0.85rem', marginBottom: '0.875rem', color: 'var(--slate-500)' }}>
              🔒 Only visible to you in your dashboard — not shown on the emergency scan page.
            </p>
            <textarea
              className="form-textarea"
              value={form.privateNotes}
              onChange={e => setField('privateNotes', e.target.value)}
              placeholder="e.g. GP: Dr. Mehta — +91 94567 89012. Last hospitalization: March 2023, Apollo Hospital."
              maxLength={1000}
            />
          </div>

          <button type="submit" className="btn btn--primary btn--full" style={{ padding: '0.875rem', fontSize: '1rem' }} disabled={saving}>
            {saving ? 'Saving profile & generating QR…' : 'Save Profile & Get My QR Code →'}
          </button>
        </form>
      </div>
    </div>
  );
}
