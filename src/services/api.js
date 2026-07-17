// Use environment variable or fallback to default
const API_BASE_URL = import.meta.env.VITE_BACKEND_URL 
  ? `${import.meta.env.VITE_BACKEND_URL}/api`
  : 'http://localhost:3001/api';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
    console.log('[ApiService] Using backend URL:', this.baseURL);
  }

  // Generic request method
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    // Add auth token if available
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, config);
      
      // Handle non-JSON responses
      let data;
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        const text = await response.text();
        throw new Error(`Server returned non-JSON response: ${text.substring(0, 100)}`);
      }

      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      console.error('Request URL:', url);
      console.error('Error details:', {
        message: error.message,
        name: error.name,
        stack: error.stack
      });
      
      // Improve error messages for network issues
      if (error.message === 'Failed to fetch' || error.name === 'TypeError' || error.message.includes('fetch')) {
        const backendUrl = this.baseURL.replace('/api', '');
        throw new Error(`Cannot connect to backend server at ${backendUrl}. Please ensure:
1. Backend server is running (check: ${backendUrl}/health)
2. Backend URL is correct in .env file
3. No firewall is blocking the connection`);
      }
      throw error;
    }
  }

  // Authentication methods
  async register(userData) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async verifyOTP(email, otp) {
    return this.request('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp }),
    });
  }

  async resendOTP(email) {
    return this.request('/auth/resend-otp', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async login(email, password) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async getProfile() {
    return this.request('/auth/profile');
  }

  async logout() {
    return this.request('/auth/logout', {
      method: 'POST',
    });
  }

  // Assessment methods
  async getQuestions() {
    return this.request('/assessments/questions');
  }

  async startAssessment() {
    return this.request('/assessments/start', {
      method: 'POST',
    });
  }

  async submitResponse(assessmentId, questionId, responseValue, responseData = {}) {
    return this.request(`/assessments/${assessmentId}/response`, {
      method: 'POST',
      body: JSON.stringify({
        questionId,
        responseValue,
        responseData,
      }),
    });
  }

  async completeAssessment(assessmentId) {
    return this.request(`/assessments/${assessmentId}/complete`, {
      method: 'POST',
    });
  }

  async getAssessmentResults(assessmentId) {
    return this.request(`/assessments/${assessmentId}/results`);
  }

  async getAssessmentHistory() {
    return this.request('/assessments/history');
  }

  // Health check (note: health endpoint is at root, not /api)
  async healthCheck() {
    const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';
    try {
      const response = await fetch(`${backendUrl}/health`);
      if (!response.ok) {
        throw new Error(`Health check failed: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Health check failed:', error);
      throw error;
    }
  }
}

// Create and export a singleton instance
const apiService = new ApiService();
export default apiService;
