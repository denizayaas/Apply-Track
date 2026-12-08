export const stages = ['Saved', 'Applied', 'Interview', 'Offer', 'Closed'] as const
export const workTypes = ['Remote', 'Hybrid', 'On-site'] as const

export type ApplicationStatus = (typeof stages)[number]
export type WorkType = (typeof workTypes)[number]

export type Application = {
  id: string
  company: string
  position: string
  location: string
  workType: WorkType
  status: ApplicationStatus
  appliedDate: string
  notes: string
}
