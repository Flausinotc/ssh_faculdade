/**
 * Cliente HTTP para consumir a API PHP
 * Substitui o tRPC por chamadas HTTP simples
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...((options.headers as Record<string, string>) || {}),
    };

    // Adicionar token ao header se existir
    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
        credentials: 'include', // Enviar cookies
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Erro na requisição');
      }

      return data;
    } catch (error: any) {
      throw new Error(error.message || 'Erro ao conectar com o servidor');
    }
  }

  private getToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  private setToken(token: string): void {
    localStorage.setItem('auth_token', token);
  }

  private clearToken(): void {
    localStorage.removeItem('auth_token');
  }

  // AUTENTICAÇÃO
  async register(email: string, password: string, name?: string) {
    const response = await this.request<any>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    });

    if ((response.data as any)?.token) {
      this.setToken((response.data as any).token);
    }

    return response;
  }

  async login(email: string, password: string) {
    const response = await this.request<any>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if ((response.data as any)?.token) {
      this.setToken((response.data as any).token);
    }

    return response;
  }

  async getMe() {
    return this.request('/auth/me', { method: 'GET' });
  }

  async logout() {
    const response = await this.request('/auth/logout', { method: 'POST' });
    this.clearToken();
    return response;
  }

  // PACIENTES
  async createPatient(data: any) {
    return this.request('/patients', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async listPatients() {
    return this.request('/patients', { method: 'GET' });
  }

  async getPatient(id: number) {
    return this.request(`/patients/${id}`, { method: 'GET' });
  }

  async updatePatient(id: number, data: any) {
    return this.request(`/patients/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deletePatient(id: number) {
    return this.request(`/patients/${id}`, { method: 'DELETE' });
  }

  // CONSULTAS
  async createConsultation(data: any) {
    return this.request('/consultations', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async listConsultationsByPatient(patientId: number) {
    return this.request(`/consultations/patient/${patientId}`, { method: 'GET' });
  }

  async getConsultation(id: number) {
    return this.request(`/consultations/${id}`, { method: 'GET' });
  }

  async updateConsultation(id: number, data: any) {
    return this.request(`/consultations/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // PRONTUÁRIOS
  async createMedicalRecord(data: any) {
    return this.request('/medical-records', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async listMedicalRecordsByPatient(patientId: number) {
    return this.request(`/medical-records/patient/${patientId}`, { method: 'GET' });
  }

  async getMedicalRecord(id: number) {
    return this.request(`/medical-records/${id}`, { method: 'GET' });
  }
}

export const api = new ApiClient();
