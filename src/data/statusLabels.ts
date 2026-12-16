import type { ChipTone } from '../components/ui/StatusChip'
import type { ClientStatus } from './types'

export const statusLabels: Record<ClientStatus, { label: string; tone: ChipTone }> = {
  'link-sent': { label: 'Link sent', tone: 'brand' },
  'checklist-approved': { label: 'Checklist approved', tone: 'success' },
  'change-request': { label: 'Change request', tone: 'warning' },
  'job-complete': { label: 'Job complete', tone: 'neutral' },
}
