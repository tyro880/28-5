import { runQuery, execute, getLastInsertId } from '../db/init.js';

export const ScheduleModel = {
  getByDoctorId(doctorId) {
    return runQuery(`
      SELECT s.*, d.name as doctor_name, dept.name as department_name
      FROM schedules s
      LEFT JOIN doctors d ON s.doctor_id = d.id
      LEFT JOIN departments dept ON d.department_id = dept.id
      WHERE s.doctor_id = ? AND date >= date('now')
      ORDER BY s.date, s.time_slot
    `, [doctorId]);
  },

  getByDate(date) {
    return runQuery(`
      SELECT s.*, d.name as doctor_name, dept.name as department_name
      FROM schedules s
      LEFT JOIN doctors d ON s.doctor_id = d.id
      LEFT JOIN departments dept ON d.department_id = dept.id
      WHERE s.date = ?
      ORDER BY dept.name, d.name, s.time_slot
    `, [date]);
  },

  getById(id) {
    const result = runQuery(`
      SELECT s.*, d.name as doctor_name, dept.name as department_name
      FROM schedules s
      LEFT JOIN doctors d ON s.doctor_id = d.id
      LEFT JOIN departments dept ON d.department_id = dept.id
      WHERE s.id = ?
    `, [id]);
    return result.length > 0 ? result[0] : null;
  },

  create(doctorId, date, timeSlot, maxCapacity) {
    execute(
      'INSERT INTO schedules (doctor_id, date, time_slot, max_capacity, remaining) VALUES (?, ?, ?, ?, ?)',
      [doctorId, date, timeSlot, maxCapacity, maxCapacity]
    );
    return getLastInsertId();
  },

  updateRemaining(id, change) {
    execute('UPDATE schedules SET remaining = remaining + ? WHERE id = ?', [change, id]);
  },

  delete(id) {
    const appointments = runQuery(`
      SELECT COUNT(*) as count FROM appointments 
      WHERE schedule_id = ? AND status = 'pending'
    `, [id]);
    
    if (appointments.length > 0 && appointments[0].count > 0) {
      return { 
        success: false, 
        message: `该排班上有 ${appointments[0].count} 个待就诊的预约，无法删除` 
      };
    }
    
    execute('DELETE FROM schedules WHERE id = ?', [id]);
    return { success: true };
  }
};
