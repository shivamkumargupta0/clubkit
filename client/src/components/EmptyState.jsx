export default function EmptyState({ icon: Icon, title, description, actionLabel, onAction }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 px-6 text-center bg-card border border-dashed border-border rounded-xl">
      {Icon && (
        <div className="w-12 h-12 rounded-xl bg-surface flex items-center justify-center mb-3.5">
          <Icon size={24} className="text-primary" />
        </div>
      )}
      <h3 className="text-base font-bold text-dark mb-1">{title}</h3>
      {description && <p className="text-sm text-muted max-w-xs mb-4">{description}</p>}
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="px-4 py-2 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-forest transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}
