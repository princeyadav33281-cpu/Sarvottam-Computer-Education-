// Edit this file to update the website. It is public: never add mobile numbers or private details.
// category: Admission, Examination, Result, Holiday, Course or Important. date: YYYY-MM-DD. pdf: "files/name.pdf" or ""
const NOTICES = [
  { title: "Admission enquiries", date: "2026-12-30", category: "Admission", pdf: "", text: "For admission, fees and batch timings call 7255960763 or 7667272010." }
];
// Add only real reviews, with the student's permission: { name: "name", course: "DCA", rating: 5, text: "their words" }
const TESTIMONIALS = [];
// Put a photo in the images folder, then add a line here. Categories: "Institute", "Computer lab", "Classroom",
// "Practical training", "Student activities", "Events", "Certificate distribution"
const GALLERY = [
  { file: "images/banner.jpg", title: "Institute banner", category: "Institute" },
  { file: "images/logo.png", title: "Institute logo", category: "Institute" },
  { file: "images/director.jpg", title: "Director Prince Kumar", category: "Institute" }
];
// YouTube videos: id is the part after v= in the link, for example { id: "VIDEO_ID", title: "Annual function" }
const VIDEOS = [];
// Other faculty, for example: { name: "Full name", role: "Computer teacher", qualification: "BCA", expertise: "Tally, MS Office" }
const FACULTY = [];
// Course durations: type between the quotes, for example "DCA": "6 months". Names must match the course cards.
const DURATIONS = {"Basic Computer": "", "DCA": "", "ADCA": "", "PGDCA": "", "MS Office": "", "Tally Prime": "", "Hindi Typing": "", "English Typing": "", "Internet & Digital Skills": "", "HTML": "", "C": "", "C++": "", "Java": "", "Python (Basic)": ""};
// Contact page details. Fill in between the quotes; social links must start with https://
const CONTACT = { email: "", hours: "", facebook: "", youtube: "", instagram: "" };
// Put a PDF in the files folder, then add a line. category must match a button on the Download Center.
const DOWNLOADS = [
  { title: "Computer keyboard shortcuts", category: "Computer Shortcuts", file: "files/computer-shortcuts.pdf" },
  { title: "English typing practice", category: "Typing Practice Material", file: "files/typing-practice.pdf" }
];
// Add only vacancies you have checked in the official notification. deadline: YYYY-MM-DD or "".
// categories: Computer Operator, Data Entry, Typing, Government, Private, Internship, Skill Development
// Example: { title: "", org: "", categories: ["Government", "Data Entry"], eligibility: "", deadline: "", link: "https://" },
const JOBS = [];
const PORTALS = [
  { title: "National Career Service", org: "Government of India", categories: ["Government", "Private"], link: "https://www.ncs.gov.in/" },
  { title: "Staff Selection Commission", org: "Central government recruitment", categories: ["Government"], link: "https://ssc.gov.in/" },
  { title: "Bihar Public Service Commission", org: "Bihar government recruitment", categories: ["Government"], link: "https://bpsc.bihar.gov.in/" },
  { title: "Bihar Staff Selection Commission", org: "Bihar government recruitment", categories: ["Government"], link: "https://bssc.bihar.gov.in/" },
  { title: "AICTE Internship Portal", org: "AICTE", categories: ["Internship"], link: "https://internship.aicte-india.org/" },
  { title: "Skill India Digital Hub", org: "Government of India", categories: ["Skill Development"], link: "https://www.skillindiadigital.gov.in/" }
];
