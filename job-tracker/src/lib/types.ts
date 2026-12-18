export const STATUSES = ["Wishlist", "Applied", "OA", "Interview", "Offer", "Rejected"] as const;
export type Status = (typeof STATUSES)[number];

export const STATUS_LABELS: Record<Status, string> = {
  Wishlist: "Wishlist",
  Applied: "Applied",
  OA: "Online Assessment",
  Interview: "Interview",
  Offer: "Offer",
  Rejected: "Rejected",
};

export const SOURCES = [
  "LinkedIn",
  "Naukri",
  "Internshala",
  "Wellfound",
  "Company Website",
  "Referral",
  "Other",
];

export interface Application {
  id: number;
  company: string;
  role: string;
  location: string | null;
  job_url: string | null;
  source: string | null;
  salary: string | null;
  status: Status;
  applied_date: string | null;
  follow_up_date: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Stats {
  total: number;
  active: number;
  counts: Record<string, number>;
  funnel: { applied: number; oa: number; interview: number; offer: number; rejected: number; responded: number };
  rates: { response: number; interview: number; offer: number };
  weekly: { week: string; count: number }[];
  sources: { source: string; total: number; interviews: number }[];
  followUps: { id: number; company: string; role: string; follow_up_date: string; status: string }[];
}
