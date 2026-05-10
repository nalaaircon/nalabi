import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

// Format currency to IDR
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(amount || 0)
}

// Format date
export const formatDate = (date) => {
  if (!date) return '-'
  const d = new Date(date)
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(d)
}

// Format date with time
export const formatDateTime = (date) => {
  if (!date) return '-'
  const d = new Date(date)
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(d)
}

// Generate random ID
export const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

// Calculate percentage
export const calculatePercentage = (value, total) => {
  if (!total || total === 0) return 0
  return ((value / total) * 100).toFixed(2)
}

// Truncate text
export const truncate = (str, length = 50) => {
  if (!str) return ''
  if (str.length <= length) return str
  return str.substring(0, length) + '...'
}

// Get status color
export const getStatusColor = (status) => {
  const colors = {
    prospek: 'bg-purple-100 text-purple-700',
    survey: 'bg-blue-100 text-blue-700',
    pengerjaan: 'bg-yellow-100 text-yellow-700',
    selesai: 'bg-green-100 text-green-700',
    ditolak: 'bg-red-100 text-red-700'
  }
  return colors[status] || 'bg-gray-100 text-gray-700'
}

// Get status label
export const getStatusLabel = (status) => {
  const labels = {
    prospek: 'Prospek',
    survey: 'Survey',
    pengerjaan: 'On Progress',
    selesai: 'Selesai',
    ditolak: 'Ditolak'
  }
  return labels[status] || status
}
