/**
 * Sample data used while the front end is built on its own.
 * Every screen reads through this module, so swapping in the real
 * Cloudflare API later means changing this layer only.
 */
import type { Client, Question, Room } from './types'

export const business = {
  name: 'Sparkle Home Cleaning',
  initials: 'SH',
  ownerEmail: 'you@yourbusiness.com',
}

export const clients: Client[] = [
  { id: 'amara', name: 'Amara Okafor', email: 'amara@example.com', status: 'checklist-approved', activity: 'Approved 12 Dec' },
  { id: 'tunde', name: 'Tunde Bakare', email: 'tunde@example.com', status: 'link-sent', activity: 'Link sent 2 days ago' },
  { id: 'ngozi', name: 'Ngozi Eze', email: 'ngozi@example.com', status: 'change-request', activity: 'Asked to add: inside the oven' },
  { id: 'daniel', name: 'Daniel Mensah', email: 'daniel@example.com', status: 'link-sent', activity: 'Link sent today' },
  { id: 'ife', name: 'Ife Adeyemi', email: 'ife@example.com', status: 'job-complete', activity: 'Completed 3 Dec' },
]

export const job = {
  client: clients[0],
  property: '3-bed bungalow · 14 Palm Avenue',
  approvedAt: 'Approved 12 Dec, 10:42',
  clientLink: 'cleancheck.app/c/8f2k…9xq',
  changeRequest: { count: 1, text: 'Amara asked to add: clean inside the oven' },
  dispute: { count: 1, text: 'Amara disputed: clean inside fridge' },
}

/** What the client asked for in the change request shown to the owner. */
export const changeRequestDetail = {
  item: 'Clean inside the oven',
  room: 'Kitchen',
  requestedAt: '14 Dec, 09:15',
  note: 'The oven is very greasy. Could you do it on the same day as the rest?',
}

/** The item the client disputed after the job, shown to the owner. */
export const disputeDetail = {
  item: 'Clean inside fridge',
  room: 'Kitchen',
  comment: 'The bottom shelf still has stains.',
  photoCheck: 'The AI found little change on the bottom shelf.',
}

/** Rooms and approved checklist shown on the owner's job details screen. */
export const approvedRooms: Room[] = [
  {
    name: 'Kitchen',
    photoCount: 3,
    items: [
      { label: 'Mop floor' },
      { label: 'Scrub walls (4 walls)' },
      { label: 'Clean cooker and hob' },
      { label: 'Clean inside fridge', source: 'client-added' },
      { label: 'Wipe washing machine' },
    ],
  },
  {
    name: 'Living room',
    photoCount: 3,
    items: [
      { label: 'Vacuum sofas and rugs' },
      { label: 'Deep clean chairs', source: 'client-added' },
      { label: 'Mop floor' },
    ],
  },
  {
    name: 'Bedroom 1',
    photoCount: 2,
    items: [{ label: 'Move bed and clean underneath', source: 'client-added' }, { label: 'Dust surfaces' }],
  },
]

export const otherPhotoRooms = [
  { name: 'Bedroom 2', photoCount: 2 },
  { name: 'Bathroom', photoCount: 2 },
]

/** Checklist the client sees on their own dashboard (17 items across 3 rooms). */
export const clientRooms: Room[] = [
  {
    name: 'Kitchen',
    photoCount: 3,
    items: [
      { label: 'Mop floor' },
      { label: 'Scrub walls (4 walls)', source: 'you-chose' },
      { label: 'Clean cooker and hob' },
      { label: 'Clean inside fridge', source: 'you-chose' },
      { label: 'Clean inside oven', source: 'you-chose' },
      { label: 'Wipe washing machine' },
      { label: 'Wipe worktops' },
      { label: 'Wipe cupboard doors', source: 'added-by-you' },
    ],
  },
  {
    name: 'Living room',
    photoCount: 3,
    items: [
      { label: 'Vacuum sofas and rugs' },
      { label: 'Deep clean chairs' },
      { label: 'Mop floor' },
      { label: 'Dust shelves and TV unit' },
      { label: 'Wipe windowsills' },
    ],
  },
  {
    name: 'Bedroom 1',
    photoCount: 2,
    items: [
      { label: 'Move bed and clean underneath' },
      { label: 'Dust surfaces' },
      { label: 'Vacuum floor' },
      { label: 'Wipe wardrobe doors' },
    ],
  },
]

export const kitchenQuestions: Question[] = [
  { id: 'fridge', prompt: 'Clean inside the fridge?', hint: 'We spotted a fridge', answer: 'yes' },
  { id: 'freezer', prompt: 'Clean inside the freezer?', hint: 'We spotted a freezer', answer: 'no' },
  { id: 'oven', prompt: 'Clean inside the oven?', hint: 'We spotted an oven', answer: 'yes' },
  { id: 'walls', prompt: 'Scrub the walls?', hint: '4 walls spotted', answer: 'yes' },
]

/** Job day progress: 5 of 12 items done. */
export const jobDay = {
  doneCount: 5,
  totalCount: 12,
  arrivalPhotos: 8,
}
