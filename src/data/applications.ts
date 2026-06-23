import type { Application } from "../types/application"

export const applications: Application[] = [
  {
    id: 1,
    company: "Lacivert",
    position: "Front-End Web Developer",
    location: "Izmir, Turkey",
    workType: "On-site",
    status: "Waiting",
    appliedDate: "2026-06-23",
    responseDays: null,
    source: "Company Website",
    notes: "Applied through contact form / email."
  },
  {
    id: 2,
    company: "Sagatise",
    position: "Marka İletişim Uzmanı",
    location: "Izmir, Turkey",
    workType: "Remote",
    status: "No Response",
    appliedDate: "2026-06-20",
    responseDays: null,
    source: "LinkedIn",
    notes: "Creative and digital communication role."
  },
  {
    id: 3,
    company: "Nova Digital",
    position: "Frontend Developer",
    location: "Remote",
    workType: "Remote",
    status: "Positive",
    appliedDate: "2026-06-12",
    responseDays: 4,
    source: "LinkedIn",
    notes: "HR reached out for a first interview."
  },
  {
    id: 4,
    company: "Pixel House",
    position: "React Developer",
    location: "Istanbul, Turkey",
    workType: "Hybrid",
    status: "Interview",
    appliedDate: "2026-06-10",
    responseDays: 3,
    source: "Career Page",
    notes: "Technical interview scheduled."
  },
  {
    id: 5,
    company: "MediaLab",
    position: "Software Developer",
    location: "Remote",
    workType: "Remote",
    status: "Negative",
    appliedDate: "2026-06-05",
    responseDays: 6,
    source: "LinkedIn",
    notes: "Rejected after CV review."
  },
  {
    id: 6,
    company: "Webline Agency",
    position: "Junior Node.js Developer",
    location: "Remote",
    workType: "Remote",
    status: "Waiting",
    appliedDate: "2026-06-18",
    responseDays: null,
    source: "Job Board",
    notes: "JavaScript-focused backend role."
  }
]