/**
 * HomePage — Marketing / landing page
 */

import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

const features = [
  {
    icon: '🏥',
    title: 'Critical Info Instantly',
    desc: 'Blood group, allergies, conditions and emergency contacts — visible in seconds with no login.',
  },
  {
    icon: '🔒',
    title: 'Secure by Design',
    desc: 'QR codes contain only a UUID. All medical data stays encrypted in our database.',
  },
  {
    icon: '📱',
    title: 'Works on Any Device',
    desc: 'Any smartphone camera can scan your QR — no app required for first responders.',
  },
  {
    icon: '✏️',
    title: 'Always Up to Date',
    desc: 'Update your medical profile anytime from your dashboard. Changes are reflected instantly.',
  },
];

export default function HomePage() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--slate-50)' }}>
      <Navbar />

      {/* Hero */}
      <section style={{
        background: 'linear-gradient(135deg, var(--slate-900) 0%, #1a3a4a 100%)',
        color: 'white',
        padding: '5rem 1.25rem',
        textAlign: 'center',
      }}>
        <div style={{ maxWidth: 640, margin: '0 auto' }}>
          <div style={{
            display: 'inline-block',
            background: 'rgba(231,57,70,0.18)',
            color: '#FF8B95',
            borderRadius: 100,
            padding: '0.3rem 0.9rem',
            fontSize: '0.8rem',
            fontWeight: 600,
            letterSpacing: '0.05em',
            marginBottom: '1.25rem',
            textTransform: 'uppercase',
          }}>
            Emergency Healthcare
          </div>
          <h1 style={{ fontSize: '2.75rem', fontWeight: 700, color: 'white', lineHeight: 1.15, marginBottom: '1.25rem' }}>
            Your Medical Profile,<br />One Scan Away
          </h1>
          <p style={{ fontSize: '1.125rem', color: 'rgba(255,255,255,0.7)', marginBottom: '2.25rem', lineHeight: 1.7 }}>
            Carry a QR card. In an emergency, first responders scan it to instantly
            access your critical health information — blood type, allergies, medications,
            and who to call.
          </p>
          <div style={{ display: 'flex', gap: '0.875rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/register" className="btn btn--danger" style={{ fontSize: '1rem', padding: '0.75rem 1.75rem' }}>
              Create Your MedQR Card
            </Link>
            <Link to="/login" className="btn btn--ghost" style={{ color: 'white', borderColor: 'rgba(255,255,255,0.3)', fontSize: '1rem', padding: '0.75rem 1.75rem' }}>
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '4rem 1.25rem' }}>
        <div className="container">
          <h2 style={{ textAlign: 'center', marginBottom: '2.5rem' }}>How It Works</h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1.25rem',
          }}>
            {features.map((f) => (
              <div key={f.title} className="card" style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>{f.icon}</div>
                <h3 style={{ marginBottom: '0.5rem' }}>{f.title}</h3>
                <p style={{ fontSize: '0.9rem', lineHeight: 1.6 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Steps */}
      <section style={{ background: 'var(--teal-light)', padding: '4rem 1.25rem' }}>
        <div className="container" style={{ maxWidth: 680 }}>
          <h2 style={{ textAlign: 'center', marginBottom: '2rem', color: 'var(--teal-dark)' }}>Get Started in 3 Steps</h2>
          {[
            { n: '1', title: 'Create an account', desc: 'Register with your email and a secure password.' },
            { n: '2', title: 'Fill in your medical profile', desc: 'Add blood group, allergies, conditions, medications and emergency contacts.' },
            { n: '3', title: 'Download & carry your QR', desc: 'Print it, save it on your phone, or add it to your wallet. Done.' },
          ].map((step) => (
            <div key={step.n} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
              <div style={{
                width: 36, height: 36, borderRadius: '50%',
                background: 'var(--teal)', color: 'white',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 700, fontSize: '1rem', flexShrink: 0,
              }}>{step.n}</div>
              <div>
                <h3 style={{ marginBottom: '0.25rem', color: 'var(--teal-dark)' }}>{step.title}</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--slate-600)' }}>{step.desc}</p>
              </div>
            </div>
          ))}
          <div style={{ textAlign: 'center', marginTop: '2rem' }}>
            <Link to="/register" className="btn btn--primary" style={{ fontSize: '1rem', padding: '0.75rem 2rem' }}>
              Get My QR Card — Free
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ textAlign: 'center', padding: '2rem 1.25rem', color: 'var(--slate-400)', fontSize: '0.85rem' }}>
        <p>MedQR — QR Healthcare Emergency System &copy; {new Date().getFullYear()}</p>
        <p style={{ marginTop: '0.4rem' }}>For emergencies, always call local emergency services first.</p>
      </footer>
    </div>
  );
}
