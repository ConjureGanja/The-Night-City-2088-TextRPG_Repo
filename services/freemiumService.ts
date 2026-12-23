// Freemium API service for Night City 2088
// This handles API calls through your backend to implement usage limits

interface UserStatus {
  isPremium: boolean;
  usageToday: number;
  limit: number;
  remaining: number;
}

interface ApiResponse<T> {
  response: T;
  usage?: {
    totalTokens: number;
    promptTokens: number;
    completionTokens: number;
  };
}

interface FreemiumError {
  error: string;
  message?: string;
  upgradeUrl?: string;
}

class FreemiumApiService {
  private baseUrl: string;
  constructor() {
    // Handle both browser and Node.js environments
    let apiUrl = 'http://localhost:3001';
    try {
      // Only access import.meta in browser environment
      if (typeof window !== 'undefined' && (import.meta as any).env?.VITE_API_URL) {
        apiUrl = (import.meta as any).env.VITE_API_URL;
      }
    } catch (e) {
      // Fallback for Node.js environment
      apiUrl = process.env.VITE_API_URL || 'http://localhost:3001';
    }
    this.baseUrl = apiUrl;
  }

  private async makeRequest<T>(endpoint: string, data: any): Promise<T> {
    const response = await fetch(`${this.baseUrl}/api${endpoint}`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...data
      })
    });

    const result = await response.json();
    
    if (!response.ok) {
      throw result as FreemiumError;
    }
    
    return result;
  }

  async getUserStatus(): Promise<UserStatus> {
    return this.makeRequest<UserStatus>('/user/status', {});
  }

  async sendChatMessage(
    messages: Array<{ role: string; content: string }>,
    systemInstruction?: string,
    temperature?: number
  ): Promise<ApiResponse<string>> {
    return this.makeRequest<ApiResponse<string>>('/gemini/chat', {
      messages,
      systemInstruction,
      temperature
    });
  }

  async generateImage(prompt: string): Promise<ApiResponse<string>> {
    return this.makeRequest<ApiResponse<string>>('/gemini/generate-image', {
      prompt
    });
  }

  async createCheckoutSession(): Promise<{ url?: string; message?: string; pricing?: any }> {
    return this.makeRequest('/create-checkout-session', {});
  }

  // Check if service is available
  async healthCheck(): Promise<{ status: string; service: string }> {
    const response = await fetch(`${this.baseUrl}/api/health`);
    return response.json();
  }
}

export const freemiumApi = new FreemiumApiService();
export type { UserStatus, ApiResponse, FreemiumError };
