import { Link } from 'react-router-dom'
import { Mail, MapPin, ShieldCheck } from 'lucide-react'
import BrandLogo from './BrandLogo'

export default function Footer() {
  return (
    <footer id="contact" className="bg-dark text-white border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5">
            <div className="mb-3">
              <BrandLogo dark />
            </div>
            <p className="text-white/65 text-sm leading-relaxed max-w-sm">
              Shared equipment desk for recognized campus societies, student councils, and event committees. Track reservations, handovers, and return audits without spreadsheet chaos.
            </p>
            <div className="inline-flex items-center gap-2 mt-4 text-xs font-mono text-lime/90 bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg">
              <ShieldCheck size={14} /> Institutional Asset Ledger
            </div>
          </div>

          <div className="md:col-span-3">
            <h4 className="font-semibold text-xs mb-3 text-white/50 uppercase tracking-wider font-mono">Navigation</h4>
            <ul className="space-y-2">
              {[
                { label: 'Equipment Catalog', to: '/equipment' },
                { label: 'Checkout Workflow', to: '/#workflow' },
                { label: 'Participating Clubs', to: '/#clubs' },
                { label: 'Borrowing Guidelines', to: '/#guidelines' },
                { label: 'Account Sign In', to: '/login' },
              ].map(l => (
                <li key={l.label}>
                  <Link to={l.to} className="text-sm text-white/70 hover:text-lime transition-colors">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h4 className="font-semibold text-xs mb-3 text-white/50 uppercase tracking-wider font-mono">Student Affairs Support</h4>
            <div className="space-y-3 text-sm text-white/70">
              <div className="flex items-center gap-2.5">
                <Mail size={15} className="text-lime flex-shrink-0" />
                <span>equipment-desk@clubkit.edu</span>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin size={15} className="text-lime flex-shrink-0 mt-0.5" />
                <span>Student Activity Center, Block B · Mon–Sat 09:00–19:00</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/50">
          <span>© {new Date().getFullYear()} ClubKit Campus Registry</span>
          <span className="font-mono">Built for student clubs &amp; university operations</span>
        </div>
      </div>
    </footer>
  )
}
