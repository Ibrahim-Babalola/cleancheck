import { statusLabels } from '../../data/statusLabels'
import type { ClientStatus } from '../../data/types'
import { StatusChip } from './StatusChip'

export function ClientStatusChip({ status }: { status: ClientStatus }) {
  const { label, tone } = statusLabels[status]
  return <StatusChip label={label} tone={tone} />
}
