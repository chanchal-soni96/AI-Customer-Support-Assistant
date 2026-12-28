export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8000";

export const USER_ROLES = {
  ADMIN: "admin",
  AGENT: "agent",
  CUSTOMER: "customer",
};

export const TICKET_STATUS = {
  OPEN: "open",
  IN_PROGRESS: "in_progress",
  RESOLVED: "resolved",
  CLOSED: "closed",
};

export const TICKET_PRIORITY = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
  URGENT: "urgent",
};