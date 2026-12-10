export type Role = 'admin' | 'technician' | 'customer';

export type TicketStatus =
  | 'open'
  | 'assigned'
  | 'in_progress'
  | 'resolved'
  | 'closed'
  | 'rejected';

export type Priority = 'low' | 'medium' | 'high';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string | null;
  address?: string | null;
  createdAt?: string;
}

export interface AuthResponse extends User {
  token: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  phone?: string;
  address?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface Category {
  id: string;
  name: string;
  description?: string | null;
  createdAt?: string;
}

export interface Ticket {
  id: string;
  ticketNumber: string;
  title: string;
  description?: string | null;
  photoUrl?: string | null;
  proofUrl?: string | null;
  status: TicketStatus;
  priority: Priority;
  customerId: string;
  customerName?: string | null;
  categoryId?: string | null;
  categoryName?: string | null;
  technicianId?: string | null;
  technicianName?: string | null;
  assignedAt?: string | null;
  resolvedAt?: string | null;
  closedAt?: string | null;
  resolutionNote?: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface TicketHistory {
  id: string;
  status: TicketStatus;
  note?: string | null;
  changedBy?: string | null;
  changedByName?: string | null;
  createdAt: string;
}

export interface TicketNote {
  id: string;
  note: string;
  createdBy?: string | null;
  createdByName?: string | null;
  createdAt: string;
}

export interface Technician {
  id: string;
  userId?: string | null;
  name: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  expertise?: string | null;
  status?: string | null;
  completedTickets?: number;
  rating?: number | null;
}

export interface Customer {
  id: string;
  userId?: string | null;
  name: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  createdAt?: string;
}

export interface TechnicianPayload {
  name: string;
  email: string;
  password?: string;
  phone?: string;
  address?: string;
  expertise?: string;
  status?: string;
}

export interface CustomerPayload {
  name: string;
  email: string;
  password?: string;
  phone?: string;
  address?: string;
}

export interface CategoryPayload {
  name: string;
  description?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  ticketId?: string | null;
  createdAt: string;
}

export interface Feedback {
  id: string;
  ticketId: string;
  rating: number;
  comment?: string | null;
  customerId?: string | null;
  customerName?: string | null;
  technicianId?: string | null;
  createdAt?: string;
}

export interface TechnicianFeedbackSummary {
  averageRating: number;
  count: number;
  items: Feedback[];
}

export interface AdminDashboardData {
  totalTickets: number;
  openTickets: number;
  inProgressTickets: number;
  resolvedTickets: number;
  totalCustomers: number;
  totalTechnicians: number;
  recentTickets: Ticket[];
  statusCounts: Record<string, number>;
}

export interface TechnicianStats {
  assigned: number;
  inProgress: number;
  resolved: number;
  averageRating: number;
}

export interface TicketListResponse {
  items: Ticket[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface ReportParams {
  from?: string;
  to?: string;
  status?: TicketStatus | '';
  categoryId?: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}
