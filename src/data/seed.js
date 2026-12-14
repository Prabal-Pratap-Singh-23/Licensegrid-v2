import { addDays } from "../utils/helpers";

let n = 0;
const seat = (user, dept, lastActiveDays, project = "") => ({ id: `s${++n}`, user, dept, project, lastActiveDays });
const pay = (daysAgo, amount, note = "Subscription payment") => ({ id: `p${++n}`, date: addDays(-daysAgo), amount, note });

// Built at load time so renewal dates are always relative to "today"
export const makeSeed = () => [
  {
    id: "1", name: "Slack", vendor: "Salesforce", category: "Communication", department: "Engineering",
    costPerSeat: 8, totalSeats: 12, billing: "Monthly", renewalDate: addDays(12), autoRenew: true,
    contact: "support@slack.com", approved: true, contractTerm: "Monthly", noticeDays: 7, startDate: addDays(-400),
    payments: [pay(18, 96), pay(48, 96), pay(78, 96)],
    seats: [seat("Aarav Mehta", "Engineering", 1, "Platform"), seat("Simran Kaur", "Engineering", 0, "Platform"), seat("Rohan Gupta", "Design", 75, "Brand"),
            seat("Neha Sharma", "Marketing", 2, "Campaigns"), seat("Karan Singh", "Engineering", 95, "Platform"), seat("Priya Verma", "HR", 4),
            seat("Dev Malhotra", "Engineering", 1, "Mobile"), seat("Isha Arora", "Sales", 40, "Outbound")],
  },
  {
    id: "2", name: "Figma", vendor: "Figma Inc.", category: "Design", department: "Design",
    costPerSeat: 15, totalSeats: 6, billing: "Annual", renewalDate: addDays(48), autoRenew: true,
    contact: "billing@figma.com", approved: true, contractTerm: "12 months", noticeDays: 30, startDate: addDays(-317),
    payments: [pay(317, 1080, "Annual payment")],
    seats: [seat("Rohan Gupta", "Design", 0, "Brand"), seat("Anika Bose", "Design", 3, "Brand"), seat("Tarun Joshi", "Marketing", 66, "Campaigns"), seat("Meera Nair", "Design", 1, "Mobile")],
  },
  {
    id: "3", name: "GitHub Team", vendor: "GitHub", category: "Development", department: "Engineering",
    costPerSeat: 4, totalSeats: 10, billing: "Monthly", renewalDate: addDays(25), autoRenew: false,
    contact: "sales@github.com", approved: true, contractTerm: "Monthly", noticeDays: 0, startDate: addDays(-700),
    payments: [pay(5, 40), pay(35, 40), pay(65, 40)],
    seats: [seat("Aarav Mehta", "Engineering", 0, "Platform"), seat("Simran Kaur", "Engineering", 0, "Platform"), seat("Karan Singh", "Engineering", 1, "Platform"),
            seat("Dev Malhotra", "Engineering", 2, "Mobile"), seat("Yash Bansal", "Engineering", 35, "Mobile")],
  },
  {
    id: "4", name: "Zoom Business", vendor: "Zoom", category: "Communication", department: "Sales",
    costPerSeat: 20, totalSeats: 8, billing: "Annual", renewalDate: addDays(82), autoRenew: true,
    contact: "help@zoom.us", approved: true, contractTerm: "12 months", noticeDays: 30, startDate: addDays(-283),
    payments: [pay(283, 1920, "Annual payment")],
    seats: [seat("Isha Arora", "Sales", 1, "Outbound"), seat("Manav Chopra", "Sales", 0, "Outbound"), seat("Neha Sharma", "Marketing", 92, "Campaigns"), seat("Ritu Das", "Sales", 6, "Enterprise")],
  },
  {
    id: "5", name: "Notion", vendor: "Notion Labs", category: "Productivity", department: "Marketing",
    costPerSeat: 10, totalSeats: 15, billing: "Monthly", renewalDate: addDays(150), autoRenew: false,
    contact: "team@notion.so", approved: false, contractTerm: "Monthly", noticeDays: 0, startDate: addDays(-90),
    payments: [pay(10, 150), pay(40, 150), pay(70, 150)],
    seats: [seat("Neha Sharma", "Marketing", 0, "Campaigns"), seat("Tarun Joshi", "Marketing", 1, "Campaigns"), seat("Priya Verma", "HR", 3)],
  },
  {
    id: "6", name: "Adobe Creative Cloud", vendor: "Adobe", category: "Design", department: "Marketing",
    costPerSeat: 55, totalSeats: 3, billing: "Annual", renewalDate: addDays(5), autoRenew: true,
    contact: "enterprise@adobe.com", approved: true, contractTerm: "12 months", noticeDays: 14, startDate: addDays(-360),
    payments: [pay(360, 1980, "Annual payment")],
    seats: [seat("Anika Bose", "Design", 2, "Brand"), seat("Tarun Joshi", "Marketing", 61, "Campaigns")],
  },
];

export const seedRequests = () => [
  { id: "r1", tool: "Canva Pro", requester: "Meera Nair", department: "Design", estCost: 120, reason: "Quick social graphics without waiting on the design queue.", status: "pending", createdAt: Date.now() - 2 * 86400000 },
  { id: "r2", tool: "ChatGPT Team", requester: "Yash Bansal", department: "Engineering", estCost: 60, reason: "Faster code review and test writing for the mobile team.", status: "pending", createdAt: Date.now() - 86400000 },
];
