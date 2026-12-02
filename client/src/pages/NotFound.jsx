import { Link } from 'react-router-dom'
import { ArrowLeft, Search } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-card border border-border rounded-2xl p-8 text-center">
        <span className="inline-block font-mono text-xs font-semibold text-primary bg-softGreen px-3 py-1 rounded-md mb-4">
          ERROR 404
        </span>
        <h1 className="text-2xl font-extrabold text-dark mb-2">Page not found</h1>
        <p className="text-sm text-muted mb-6">
          The route you requested does not exist or has been moved.
        </p>
        <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 bg-primary text-white font-semibold px-5 py-2.5 rounded-xl text-sm hover:bg-forest transition-colors"
          >
            <ArrowLeft size={15} /> Back Home
          </Link>
          <Link
            to="/equipment"
            className="inline-flex items-center justify-center gap-2 border border-border text-dark font-semibold px-5 py-2.5 rounded-xl text-sm hover:bg-surface transition-colors"
          >
            <Search size={15} /> Browse Catalog
          </Link>
        </div>
      </div>
    </div>
  )
}
