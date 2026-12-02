import { useEffect } from 'react'
import { X } from 'lucide-react'

const sizeClasses = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl' }

export default function Modal({ isOpen, onClose, title, children, size = 'md' }) {
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-dark/50 backdrop-blur-[2px]" onClick={onClose} />
      <div className={`relative bg-white border border-border rounded-xl shadow-2xl w-full ${sizeClasses[size]} max-h-[90vh] flex flex-col z-10 animate-slide-in`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-border flex-shrink-0">
          <h3 className="font-bold text-dark text-base">{title}</h3>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-surface text-muted hover:text-dark transition-colors">
            <X size={18} />
          </button>
        </div>
        <div className="overflow-y-auto flex-1 p-6">{children}</div>
      </div>
    </div>
  )
}
