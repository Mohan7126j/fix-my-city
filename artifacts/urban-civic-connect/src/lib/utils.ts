import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getAuthHeaders() {
  const token = localStorage.getItem("voiceful_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function setAuthToken(token: string) {
  localStorage.setItem("voiceful_token", token);
}

export function removeAuthToken() {
  localStorage.removeItem("voiceful_token");
}

export function getStatusColor(status: string) {
  switch (status?.toLowerCase()) {
    case 'resolved': return 'bg-green-100 text-green-800 border-green-200';
    case 'in_progress': return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'rejected': return 'bg-red-100 text-red-800 border-red-200';
    case 'pending':
    default: return 'bg-orange-100 text-orange-800 border-orange-200';
  }
}

export function getStatusLabel(status: string) {
  switch (status?.toLowerCase()) {
    case 'resolved': return 'Resolved';
    case 'in_progress': return 'In Progress';
    case 'rejected': return 'Rejected';
    case 'pending': return 'Pending';
    default: return 'Unknown';
  }
}
