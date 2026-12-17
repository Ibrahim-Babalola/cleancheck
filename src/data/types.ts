export type ClientStatus = 'link-sent' | 'checklist-approved' | 'change-request' | 'job-complete'

export interface Client {
  id: string
  name: string
  email: string
  hasEmail?: boolean
  status: ClientStatus
  activity: string
}

export interface ChecklistEntry {
  label: string
  /** Where the item came from, shown as a small note. */
  source?: 'client-added' | 'you-chose' | 'added-by-you'
}

export interface Room {
  name: string
  photoCount: number
  items: ChecklistEntry[]
}

export interface Question {
  id: string
  prompt: string
  hint: string
  answer: 'yes' | 'no'
}
