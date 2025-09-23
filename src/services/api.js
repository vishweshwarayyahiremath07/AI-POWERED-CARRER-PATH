const API_BASE_URL = 'http://localhost:3001/api';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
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
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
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

  // Health check
  async healthCheck() {
    return this.request('/health');
  }
}

// Create and export a singleton instance
const apiService = new ApiService();
export default apiService;
