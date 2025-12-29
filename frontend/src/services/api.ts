const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';

export interface User {
  id: string;
  email: string;
  displayName?: string;
  phone?: string;
  role: 'customer' | 'contractor';
  rating: number;
  completedOrders: number;
  isVerified: boolean;
  createdAt: string;
}

export interface Order {
  id: string;
  customerId: string;
  customer: User;
  title: string;
  description?: string;
  materialType: 'sand' | 'gravel' | 'cement' | 'bricks' | 'concrete' | 'other';
  volume: number;
  deliveryAddress: string;
  priceRangeMin?: number;
  priceRangeMax?: number;
  status: 'open' | 'in_progress' | 'completed' | 'cancelled';
  selectedContractorId?: string;
  selectedContractor?: User;
  createdAt: string;
  updatedAt: string;
}

export interface OrderResponse {
  id: string;
  orderId: string;
  contractorId: string;
  contractor: User;
  price: number;
  message?: string;
  deliveryTime?: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  displayName: string;
  phone?: string;
  role: 'customer' | 'contractor';
}

export interface CreateOrderRequest {
  title: string;
  description?: string;
  materialType: 'sand' | 'gravel' | 'cement' | 'bricks' | 'concrete' | 'other';
  volume: number;
  deliveryAddress: string;
  priceRangeMin?: number;
  priceRangeMax?: number;
}

export interface CreateResponseRequest {
  orderId: string;
  price: number;
  message?: string;
  deliveryTime?: string;
}

class ApiService {
  private baseURL: string;
  private accessToken: string | null = null;

  constructor() {
    this.baseURL = API_BASE_URL;
    this.accessToken = localStorage.getItem('accessToken');
    // Убираем логирование токенов в production
  }

  private updateTokenFromStorage() {
    this.accessToken = localStorage.getItem('accessToken');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    // Обновляем токен из localStorage перед каждым запросом
    this.updateTokenFromStorage();
    
    const url = `${this.baseURL}${endpoint}`;
    console.log('API request:', { url, method: options.method || 'GET' });
    console.log('Current access token:', this.accessToken ? `"${this.accessToken.substring(0, 20)}..."` : 'null');
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.accessToken) {
      headers.Authorization = `Bearer ${this.accessToken}`;
      console.log('Adding Authorization header with token:', `"${this.accessToken.substring(0, 20)}..."`);
    } else {
      console.log('No access token available');
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('API error:', errorData);
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  // Аутентификация
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await this.request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    
    console.log('Login response:', response);
    console.log('Login successful, setting access token');
    
    // Бэкенд возвращает access_token и refresh_token, а не accessToken и refreshToken
    const accessToken = (response as any).access_token || response.accessToken;
    const refreshToken = (response as any).refresh_token || response.refreshToken;
    
    if (!accessToken) {
      console.error('No access token in response!');
      throw new Error('No access token received from server');
    }
    
    this.accessToken = accessToken;
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    
    console.log('Access token saved:', accessToken.substring(0, 20) + '...');
    
    return response;
  }

  async register(userData: RegisterRequest): Promise<AuthResponse> {
    const response = await this.request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    
    console.log('Register response:', response);
    console.log('Register successful, setting access token');
    
    // Бэкенд возвращает access_token и refresh_token, а не accessToken и refreshToken
    const accessToken = (response as any).access_token || response.accessToken;
    const refreshToken = (response as any).refresh_token || response.refreshToken;
    
    if (!accessToken) {
      console.error('No access token in response!');
      throw new Error('No access token received from server');
    }
    
    this.accessToken = accessToken;
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    
    console.log('Access token saved:', accessToken.substring(0, 20) + '...');
    
    return response;
  }

  async refreshToken(): Promise<AuthResponse> {
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await this.request<AuthResponse>('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
    
    console.log('Refresh response:', response);
    console.log('Token refreshed, setting new access token');
    
    // Бэкенд возвращает access_token и refresh_token, а не accessToken и refreshToken
    const accessToken = (response as any).access_token || response.accessToken;
    const newRefreshToken = (response as any).refresh_token || response.refreshToken;
    
    if (!accessToken) {
      console.error('No access token in refresh response!');
      throw new Error('No access token received from server');
    }
    
    this.accessToken = accessToken;
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', newRefreshToken);
    
    console.log('New access token saved:', accessToken.substring(0, 20) + '...');
    
    return response;
  }

  logout(): void {
    console.log('Logging out, clearing tokens');
    this.accessToken = null;
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  }

  // Пользователи
  async getProfile(): Promise<User> {
    return this.request<User>('/users/profile');
  }

  async updateProfile(userData: Partial<User>): Promise<User> {
    return this.request<User>('/users/profile', {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  }

  // Заказы
  async getOrders(): Promise<Order[]> {
    return this.request<Order[]>('/orders');
  }

  async createOrder(orderData: CreateOrderRequest): Promise<Order> {
    return this.request<Order>('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  }

  async getOrder(id: string): Promise<Order> {
    return this.request<Order>(`/orders/${id}`);
  }



  async updateOrder(id: string, orderData: Partial<Order>): Promise<Order> {
    return this.request<Order>(`/orders/${id}`, {
      method: 'PUT',
      body: JSON.stringify(orderData),
    });
  }

  async deleteOrder(id: string): Promise<void> {
    return this.request<void>(`/orders/${id}`, {
      method: 'DELETE',
    });
  }

  // Отклики
  async getResponses(): Promise<OrderResponse[]> {
    return this.request<OrderResponse[]>('/responses');
  }

  async createResponse(responseData: CreateResponseRequest): Promise<OrderResponse> {
    return this.request<OrderResponse>('/responses', {
      method: 'POST',
      body: JSON.stringify(responseData),
    });
  }

  async getResponse(id: string): Promise<OrderResponse> {
    return this.request<OrderResponse>(`/responses/${id}`);
  }

  async updateResponse(id: string, responseData: Partial<OrderResponse>): Promise<OrderResponse> {
    return this.request<OrderResponse>(`/responses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(responseData),
    });
  }

  // Системные
  async healthCheck(): Promise<{ status: string; message: string }> {
    return fetch(`${API_BASE_URL.replace('/api/v1', '')}/health`).then(res => res.json());
  }

  // Утилиты
  isAuthenticated(): boolean {
    return !!this.accessToken;
  }

  getAccessToken(): string | null {
    return this.accessToken;
  }
}

export const apiService = new ApiService(); 