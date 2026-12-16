import { cn } from '../../lib/cn'
import { CameraIcon } from './Icons'

/** Grey placeholder standing in for a captured photo. */
export function PhotoPlaceholder({ label, className }: { label: string; className?: string }) {
  return (
    <div className={cn('flex min-w-px flex-1 flex-col items-center justify-center rounded-[10px] bg-muted', className)}>
      <span className="text-[11px] leading-[14px] text-ink-soft">{label}</span>
    </div>
  )
}

interface AddPhotoButtonProps {
  className?: string
  iconClassName?: string
  onClick?: () => void
}

/** Dashed "Add" tile that opens the camera. */
export function AddPhotoButton({ className, iconClassName = 'h-[17px] w-[22px]', onClick }: AddPhotoButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex min-w-px flex-1 flex-col items-center justify-center gap-1 rounded-[10px] border-[1.5px] border-dashed border-primary bg-primary-soft',
        className,
      )}
    >
      <CameraIcon className={iconClassName} />
      <span className="text-[11px] font-semibold leading-[14px] text-brand">Add</span>
    </button>
  )
}

/** Room summary tile used in the photo grids ("Kitchen · 3 photos"). */
export function RoomPhotoTile({ name, count, className }: { name: string; count?: number; className?: string }) {
  return (
    <div className={cn('flex min-w-px flex-1 flex-col items-center justify-center gap-0.5 rounded-xl bg-muted', className)}>
      <span className="text-[13px] font-semibold leading-4 text-ink">{name}</span>
      {count !== undefined && <span className="text-[11px] leading-[14px] text-ink-soft">{count} photos</span>}
    </div>
  )
}
