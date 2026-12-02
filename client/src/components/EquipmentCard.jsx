import { Link } from 'react-router-dom'
import { MapPin, Package, ArrowUpRight } from 'lucide-react'

const statusConfig = {
  available: { label: 'Available', dot: 'bg-emerald-500', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  unavailable: { label: 'Reserved', dot: 'bg-amber-500', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  maintenance: { label: 'Maintenance', dot: 'bg-red-500', cls: 'bg-red-50 text-red-800 border-red-200' },
}

const conditionLabel = {
  excellent: 'Excellent',
  good: 'Good',
  fair: 'Fair',
  needs_repair: 'Needs Repair',
}

export default function EquipmentCard({ equipment, showDetails = true }) {
  const { _id, name, images, category, ownerClub, condition, availabilityStatus, availableQuantity, quantity, location } = equipment
  const status = statusConfig[availabilityStatus] || statusConfig.available
  const availQty = availableQuantity ?? quantity ?? 1
  const totalQty = quantity ?? 1

  return (
    <div className="group bg-card rounded-xl border border-border overflow-hidden hover:border-dark/30 transition-all flex flex-col">
      <Link to={`/equipment/${_id}`} className="relative h-48 bg-surface flex items-center justify-center overflow-hidden border-b border-border">
        {images && images.length > 0 ? (
          <img
            src={images[0]}
            alt={name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 text-muted">
            <Package size={32} strokeWidth={1.5} />
            <span className="text-xs font-mono uppercase tracking-wider">Photo Pending</span>
          </div>
        )}
        <span className="absolute top-3 left-3 text-[11px] font-mono uppercase tracking-wide px-2.5 py-1 rounded-md bg-white/95 text-dark border border-border shadow-sm">
          {category?.replace(/_/g, ' ')}
        </span>
        <span className={`absolute top-3 right-3 inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-md border ${status.cls}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
          {status.label}
        </span>
      </Link>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-bold text-dark text-[15px] leading-snug line-clamp-1">{name}</h3>
        </div>

        <p className="text-xs text-muted mb-3">
          {typeof ownerClub === 'object' ? ownerClub?.name : ownerClub || 'Campus Society'}
        </p>

        <div className="mt-auto space-y-2.5 pt-3 border-t border-border/70">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted flex items-center gap-1 truncate max-w-[65%]">
              <MapPin size={12} className="flex-shrink-0 text-primary" />
              <span className="truncate">{location || 'Club Storage'}</span>
            </span>
            <span className="font-mono font-medium text-dark tabular-nums">
              {availQty}/{totalQty} units
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-muted">
              Condition: <span className="font-medium text-dark">{conditionLabel[condition] || 'Good'}</span>
            </span>
            {showDetails && (
              <Link
                to={`/equipment/${_id}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-forest transition-colors"
              >
                Book gear <ArrowUpRight size={13} />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
