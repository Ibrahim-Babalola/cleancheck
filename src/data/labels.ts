import type { ChecklistEntry } from './types'

/** Small note shown beside a checklist item, based on where it came from. */
export function sourceNote(source: ChecklistEntry['source']): string | undefined {
  switch (source) {
    case 'client-added':
      return 'Client added'
    case 'you-chose':
      return 'You chose'
    case 'added-by-you':
      return 'Added by you'
    default:
      return undefined
  }
}
