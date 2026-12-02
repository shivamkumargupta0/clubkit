const statusMap = {
  pending: { label: 'Pending', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  approved: { label: 'Approved', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  rejected: { label: 'Rejected', cls: 'bg-red-50 text-red-800 border-red-200' },
  checked_out: { label: 'Checked Out', cls: 'bg-sky-50 text-sky-800 border-sky-200' },
  returned: { label: 'Returned', cls: 'bg-stone-100 text-stone-700 border-stone-200' },
  cancelled: { label: 'Cancelled', cls: 'bg-stone-100 text-stone-500 border-stone-200' },
  overdue: { label: 'Overdue', cls: 'bg-orange-50 text-orange-800 border-orange-200' },
  issue_reported: { label: 'Issue Reported', cls: 'bg-orange-50 text-orange-700 border-orange-200' },
  available: { label: 'Available', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  unavailable: { label: 'Unavailable', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  maintenance: { label: 'Maintenance', cls: 'bg-red-50 text-red-800 border-red-200' },
}

export default function StatusBadge({ status }) {
  const cfg = statusMap[status] || { label: status || 'Unknown', cls: 'bg-stone-100 text-stone-700 border-stone-200' }
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border ${cfg.cls}`}>
      {cfg.label}
    </span>
  )
}
