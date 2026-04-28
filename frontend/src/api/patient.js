const API_BASE = '/api/patient';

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

export const patientApi = {
  async getDepartments() {
    return fetchWithError(`${API_BASE}/departments`);
  },

  async getDoctors(departmentId) {
    const url = departmentId 
      ? `${API_BASE}/doctors?departmentId=${departmentId}`
      : `${API_BASE}/doctors`;
    return fetchWithError(url);
  },

  async getDoctorSchedules(doctorId) {
    return fetchWithError(`${API_BASE}/doctors/${doctorId}/schedules`);
  },

  async getSchedule(id) {
    return fetchWithError(`${API_BASE}/schedules/${id}`);
  },

  async createAppointment(scheduleId, patientName, patientPhone) {
    const response = await fetch(`${API_BASE}/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scheduleId, patientName, patientPhone })
    });
    const data = await response.json();
    return data;
  },

  async getAppointments(patientPhone) {
    return fetchWithError(`${API_BASE}/appointments?patientPhone=${patientPhone}`);
  },

  async cancelAppointment(id) {
    const response = await fetch(`${API_BASE}/appointments/${id}/cancel`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    const data = await response.json();
    return data;
  }
};
