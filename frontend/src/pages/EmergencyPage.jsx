/**
 * EmergencyPage — Shown when a QR code is scanned.
 * NO login required. Designed for fast loading and large, readable text.
 * Shows ONLY public medical data — no private notes, no auth info.
 */

import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../utils/api';

// ─── Sub-components ────────────────────────────────────────────────────────────

function Section({ title, color = '#F1F5F9', textColor = '#1E293B', children }) {
  return (
    <div style={{
      background: color,
      borderRadius: 16,
      padding: '1.25rem 1.375rem',
      marginBottom: '1rem',
    }}>
      <div style={{
        fontSize: '0.72rem',
        fontWeight: 700,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        color: textColor,
        opacity: 0.6,
        marginBottom: '0.625rem',
      }}>{title}</div>
      {children}
    </div>
  );
}

function TagList({ items, color }) {
  if (!items?.length) {
    return <p style={{ fontSize: '1.05rem', color: '#94A3B8', fontStyle: 'italic' }}>None on record</p>;
  }
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
      {items.map((item, i) => (
        <span key={i} style={{
          background: 'white',
          color: color,
          border: `1.5px solid ${color}`,
          borderRadius: 100,
          padding: '0.35rem 0.875rem',
          fontSize: '1rem',
          fontWeight: 500,
        }}>{item}</span>
      ))}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function EmergencyPage() {
  const { publicId } = useParams();
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPatient = async () => {
      try {
        const { data } = await api.get(`/patient/scan/${publicId}`);
        setPatient(data.patient);
      } catch (err) {
        if (err.response?.status === 404) {
          setError('Patient record not found. This QR code may be outdated or invalid.');
        } else {
          setError('Could not load patient data. Please check your connection.');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchPatient();
  }, [publicId]);

  // ── Loading ─────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        background: '#0F172A', color: 'white', fontFamily: 'DM Sans, sans-serif',
      }}>
        <div style={{
          width: 48, height: 48, borderRadius: '50%',
          border: '4px solid rgba(255,255,255,0.15)',
          borderTopColor: '#E63946',
          animation: 'spin 0.7s linear infinite',
          marginBottom: '1.25rem',
        }} />
        <p style={{ fontSize: '1.1rem', opacity: 0.7 }}>Loading medical information…</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  // ── Error ───────────────────────────────────────────────────────────────────
  if (error) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        background: '#0F172A', color: 'white', fontFamily: 'DM Sans, sans-serif',
        padding: '2rem 1.5rem', textAlign: 'center',
      }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚠️</div>
        <h2 style={{ color: 'white', marginBottom: '0.75rem' }}>Record Not Found</h2>
        <p style={{ color: 'rgba(255,255,255,0.6)', maxWidth: 400, lineHeight: 1.6 }}>{error}</p>
      </div>
    );
  }

  // ── Emergency View ──────────────────────────────────────────────────────────
  return (
    <div style={{
      minHeight: '100vh',
      background: '#0F172A',
      fontFamily: 'DM Sans, sans-serif',
      padding: '0 0 3rem',
    }}>

      {/* ── Emergency Header ─────────────────────────────────────────────── */}
      <div style={{
        background: '#E63946',
        padding: '1rem 1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
          <span style={{ fontSize: '1.5rem' }}>🚨</span>
          <div>
            <div style={{ color: 'white', fontWeight: 700, fontSize: '0.85rem', letterSpacing: '0.05em', opacity: 0.9 }}>
              EMERGENCY MEDICAL INFORMATION
            </div>
            <div style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.75rem' }}>
              MedQR — For emergency use only
            </div>
          </div>
        </div>
        <div style={{
          background: 'rgba(255,255,255,0.2)',
          color: 'white',
          padding: '0.25rem 0.625rem',
          borderRadius: 6,
          fontSize: '0.75rem',
          fontWeight: 600,
        }}>
          {new Date().toLocaleDateString()}
        </div>
      </div>

      <div style={{ padding: '1.25rem 1.25rem 0' }}>

        {/* ── Patient Name & Blood Group ──────────────────────────────────── */}
        <div style={{
          background: '#1E293B',
          borderRadius: 20,
          padding: '1.5rem',
          marginBottom: '1rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
        }}>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.45)', fontWeight: 600, letterSpacing: '0.08em', marginBottom: '0.375rem' }}>PATIENT</div>
            <h1 style={{ color: 'white', fontSize: '1.875rem', fontWeight: 700, marginBottom: '0.25rem', lineHeight: 1.1 }}>
              {patient.firstName} {patient.lastName}
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '1rem' }}>
              {patient.age} years old{patient.gender && patient.gender !== 'prefer_not_to_say' ? ` · ${patient.gender}` : ''}
            </p>
          </div>

          {/* Blood Group — largest element on the page */}
          <div style={{
            background: '#E63946',
            borderRadius: 16,
            padding: '1rem 1.5rem',
            textAlign: 'center',
            minWidth: 100,
          }}>
            <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.75)', fontWeight: 700, letterSpacing: '0.1em', marginBottom: '0.25rem' }}>BLOOD</div>
            <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'white', lineHeight: 1 }}>
              {patient.bloodGroup}
            </div>
          </div>
        </div>

        {/* ── Allergies — most critical, shown prominently ─────────────────── */}
        <Section title="⚠️ Allergies" color="#FDE8EA" textColor="#B71C2A">
          {patient.allergies?.length > 0 ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {patient.allergies.map((a, i) => (
                <span key={i} style={{
                  background: '#E63946',
                  color: 'white',
                  borderRadius: 100,
                  padding: '0.5rem 1.1rem',
                  fontSize: '1.05rem',
                  fontWeight: 600,
                }}>{a}</span>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: '1.05rem', color: '#94A3B8', fontStyle: 'italic' }}>No known allergies</p>
          )}
        </Section>

        {/* ── Conditions ───────────────────────────────────────────────────── */}
        <Section title="🏥 Medical Conditions" color="#FEF3C7" textColor="#92400E">
          <TagList items={patient.conditions} color="#D97706" />
        </Section>

        {/* ── Medications ──────────────────────────────────────────────────── */}
        <Section title="💊 Current Medications" color="#CCFBF1" textColor="#065F46">
          <TagList items={patient.medications} color="#0D9488" />
        </Section>

        {/* ── Emergency Contacts ───────────────────────────────────────────── */}
        <div style={{
          background: '#1E293B',
          borderRadius: 16,
          padding: '1.25rem 1.375rem',
          marginBottom: '1rem',
        }}>
          <div style={{
            fontSize: '0.72rem',
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'rgba(255,255,255,0.45)',
            marginBottom: '0.875rem',
          }}>📞 Emergency Contacts</div>

          {patient.emergencyContacts?.length > 0 ? (
            patient.emergencyContacts.map((c, i) => (
              <div key={i} style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.75rem 0',
                borderBottom: i < patient.emergencyContacts.length - 1 ? '1px solid rgba(255,255,255,0.06)' : 'none',
              }}>
                <div>
                  <div style={{ color: 'white', fontWeight: 600, fontSize: '1.05rem' }}>{c.name}</div>
                  {c.relationship && (
                    <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.85rem' }}>{c.relationship}</div>
                  )}
                </div>
                <a
                  href={`tel:${c.phone}`}
                  style={{
                    background: '#0D9488',
                    color: 'white',
                    padding: '0.6rem 1.1rem',
                    borderRadius: 12,
                    textDecoration: 'none',
                    fontWeight: 700,
                    fontSize: '1rem',
                    letterSpacing: '0.02em',
                  }}
                >
                  📞 {c.phone}
                </a>
              </div>
            ))
          ) : (
            <p style={{ color: 'rgba(255,255,255,0.4)', fontStyle: 'italic', fontSize: '1rem' }}>No emergency contacts recorded</p>
          )}
        </div>

        {/* ── Footer note ──────────────────────────────────────────────────── */}
        <p style={{
          textAlign: 'center',
          fontSize: '0.78rem',
          color: 'rgba(255,255,255,0.25)',
          marginTop: '1.5rem',
          lineHeight: 1.7,
        }}>
          This information is provided for emergency use only via MedQR.<br />
          Always call emergency services (112 / 911) first.
        </p>
      </div>
    </div>
  );
}
