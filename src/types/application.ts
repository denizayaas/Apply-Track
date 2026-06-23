export type ApplicationStatus =
  | "Positive"
  | "Negative"
  | "Waiting"
  | "Interview"
  | "No Response"

export type WorkType = "Remote" | "Hybrid" | "On-site"

export type Application = {
  id: number
  company: string
  position: string
  location: string
  workType: WorkType
  status: ApplicationStatus
  appliedDate: string
  responseDays: number | null
  source: string
  notes: string
}