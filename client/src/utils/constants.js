export const LEAD_STATUSES = [
  'New',
  'Contacted',
  'Interested',
  'Counselling Scheduled',
  'Counselling Completed',
  'Application Started',
  'Documents Pending',
  'Applied',
  'Admission Confirmed',
  'Converted',
  'Not Interested',
  'Lost',
];

export const LEAD_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

export const NEET_STATUSES = ['Qualified', 'Appearing', 'Not Qualified', 'Not Appeared'];

export const FOLLOWUP_TYPES = [
  'Call',
  'WhatsApp',
  'Video Counselling',
  'Office Visit',
  'Email',
  'Document Check',
];

export const APPLICATION_STATUSES = [
  'Draft',
  'Submitted',
  'Invitation Issued',
  'Visa Applied',
  'Visa Approved',
  'Enrolled',
  'Rejected',
];

export const DOCUMENT_STATUSES = ['Pending', 'Partial', 'Verified', 'Apostilled'];

export const ADMISSION_STATUSES = [
  'Pending',
  'Offer Letter Received',
  'Seat Confirmed',
  'Admitted',
  'Cancelled',
];

export const STATUS_COLORS = {
  New: 'bg-sky-50 text-sky-700 border-sky-200',
  Contacted: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Interested: 'bg-amber-50 text-amber-800 border-amber-200',
  'Counselling Scheduled': 'bg-purple-50 text-purple-700 border-purple-200',
  'Counselling Completed': 'bg-violet-50 text-violet-700 border-violet-200',
  'Application Started': 'bg-cyan-50 text-cyan-700 border-cyan-200',
  'Documents Pending': 'bg-orange-50 text-orange-700 border-orange-200',
  Applied: 'bg-blue-50 text-blue-700 border-blue-200',
  'Admission Confirmed': 'bg-teal-50 text-teal-700 border-teal-200',
  Converted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Not Interested': 'bg-slate-100 text-slate-600 border-slate-200',
  Lost: 'bg-rose-50 text-rose-700 border-rose-200',
};

export const PRIORITY_COLORS = {
  Low: 'bg-slate-100 text-slate-700',
  Medium: 'bg-blue-50 text-blue-700',
  High: 'bg-amber-50 text-amber-700',
  Urgent: 'bg-rose-50 text-rose-700',
};
