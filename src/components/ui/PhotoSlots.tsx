import { CameraIcon, CloseIcon } from './Icons'

/** Up to three photos in a row, with an add tile and remove buttons when editable. */
export function PhotoSlots({ urls, label, busy, onAdd, onRemove }: { urls: string[]; label: string; busy?: boolean; onAdd?: (file: File) => void; onRemove?: (index: number) => void }) {
  return (
    <div className="mt-2 grid grid-cols-3 gap-2">
      {urls.map((url, index) => (
        <div key={url} className="relative">
          <img src={url} alt={`${label}, photo ${index + 1}`} className="h-24 w-full rounded-[10px] object-cover" />
          {onRemove && (
            <button type="button" aria-label="Remove photo" disabled={busy} onClick={() => onRemove(index)} className="absolute right-1 top-1 flex size-7 items-center justify-center rounded-full bg-surface">
              <CloseIcon className="size-4" />
            </button>
          )}
        </div>
      ))}
      {onAdd && urls.length < 3 && (
        <label className="flex h-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-[10px] border-[1.5px] border-dashed border-primary bg-primary-soft">
          <CameraIcon className="h-5 w-[26px]" />
          <span className="text-[11px] font-semibold text-brand">{busy ? 'Wait…' : 'Add'}</span>
          <input type="file" accept="image/*" capture="environment" className="sr-only" disabled={busy}
            onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ''; if (file) onAdd(file) }} />
        </label>
      )}
    </div>
  )
}
