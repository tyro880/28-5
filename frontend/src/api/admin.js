const API_BASE = '/api/admin';

async function fetchWithError(url, options = {}) {
  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    });
    const data = await response.json();
    if (!data.success) {
      throw new Error(data.message || '请求失败');
    }
    return data.data;
  } catch (error) {
    console.error('API 请求错误:', error);
    throw error;
  }
}

export const adminApi = {
  async getAppointments(date) {
    return fetchWithError(`${API_BASE}/appointments?date=${date}`);
  },

  async getTodayQueue() {
    return fetchWithError(`${API_BASE}/today-queue`);
  },

  async completeAppointment(id) {
    const response = await fetch(`${API_BASE}/appointments/${id}/complete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    const data = await response.json();
    return data;
  },

  async callNumber(id) {
    const response = await fetch(`${API_BASE}/appointments/${id}/call`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    const data = await response.json();
    return data;
  },

  async getSchedules(date) {
    const url = date 
      ? `${API_BASE}/schedules?date=${date}`
      : `${API_BASE}/schedules`;
    return fetchWithError(url);
  },

  async createSchedule(doctorId, date, timeSlot, maxCapacity) {
    const response = await fetch(`${API_BASE}/schedules`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ doctorId, date, timeSlot, maxCapacity })
    });
    const data = await response.json();
    return data;
  },

  async deleteSchedule(id) {
    const response = await fetch(`${API_BASE}/schedules/${id}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' }
    });
    const data = await response.json();
    return data;
  },

  async getDoctors() {
    return fetchWithError(`${API_BASE}/doctors`);
  },

  async getDepartments() {
    return fetchWithError(`${API_BASE}/departments`);
  }
};
