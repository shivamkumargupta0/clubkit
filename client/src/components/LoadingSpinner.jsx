export default function LoadingSpinner({ text = '' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <div className="w-9 h-9 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      {text && <p className="text-sm text-muted">{text}</p>}
    </div>
  )
}
