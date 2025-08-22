import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// API helper functions
const API_BASE_URL = '/api';

export interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  message?: string;
}

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const defaultOptions: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include', // Include cookies for session management
  };

  const response = await fetch(url, { ...defaultOptions, ...options });
  
  if (!response.ok) {
    let errorMessage = `HTTP error! status: ${response.status}`;
    try {
      const errorData = await response.json();
      errorMessage = errorData.error || errorData.message || errorMessage;
    } catch {
      // If JSON parsing fails, use the default error message
    }
    throw new ApiError(response.status, errorMessage);
  }

  return response.json();
}

export const api = {
  // Questions API
  questions: {
    getAll: (params?: { limit?: number; random?: boolean; category?: string }) => {
      const searchParams = new URLSearchParams();
      if (params?.limit) searchParams.append('limit', params.limit.toString());
      if (params?.random) searchParams.append('random', 'true');
      if (params?.category) searchParams.append('category', params.category);
      
      const query = searchParams.toString();
      return apiRequest(`/questions${query ? `?${query}` : ''}`);
    },
    
    getById: (id: number) => apiRequest(`/questions/${id}`),
    
    create: (question: any) => 
      apiRequest('/questions', {
        method: 'POST',
        body: JSON.stringify(question),
      }),
    
    createBulk: (questions: any[]) =>
      apiRequest('/questions/bulk', {
        method: 'POST',
        body: JSON.stringify(questions),
      }),
    
    update: (id: number, question: any) =>
      apiRequest(`/questions/${id}`, {
        method: 'PUT',
        body: JSON.stringify(question),
      }),
    
    delete: (id: number) =>
      apiRequest(`/questions/${id}`, { method: 'DELETE' }),
    
    getStats: () => apiRequest('/questions/stats/overview'),
  },

  // Scores API
  scores: {
    submit: (score: any) =>
      apiRequest('/scores', {
        method: 'POST',
        body: JSON.stringify(score),
      }),
    
    getAll: (limit?: number) => {
      const query = limit ? `?limit=${limit}` : '';
      return apiRequest(`/scores${query}`);
    },
    
    getStats: () => apiRequest('/scores/stats'),
  },

  // Categories API
  categories: {
    getAll: () => apiRequest('/categories'),
    
    create: (category: any) =>
      apiRequest('/categories', {
        method: 'POST',
        body: JSON.stringify(category),
      }),
  },

  // Admin API
  admin: {
    login: (credentials: { username: string; password: string }) =>
      apiRequest('/admin/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
      }),
    
    logout: () =>
      apiRequest('/admin/logout', { method: 'POST' }),
    
    getStatus: () => apiRequest('/admin/status'),
    
    getDashboard: () => apiRequest('/admin/dashboard'),
    
    importCsv: (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      
      return apiRequest('/admin/import-csv', {
        method: 'POST',
        body: formData,
        headers: {}, // Remove Content-Type to let browser set it for FormData
      });
    },
    
    exportCsv: () => {
      const url = `${API_BASE_URL}/admin/export-csv`;
      window.open(url, '_blank');
    },
  },
};

// Time formatting utilities
export function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;
  
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  
  if (hours > 0) {
    return `${hours} ชั่วโมง ${minutes} นาที`;
  }
  return `${minutes} นาที`;
}

// Score utilities
export function getScoreColor(score: number): string {
  if (score >= 80) return 'text-green-600';
  if (score >= 60) return 'text-yellow-600';
  return 'text-red-600';
}

export function getScoreLabel(score: number): string {
  if (score >= 80) return 'ดีเยี่ยม';
  if (score >= 70) return 'ดี';
  if (score >= 60) return 'ผ่าน';
  return 'ไม่ผ่าน';
}