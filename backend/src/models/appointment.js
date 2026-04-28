import { runQuery, execute, getLastInsertId } from '../db/init.js';
import { ScheduleModel } from './schedule.js';

export const AppointmentModel = {
  create(scheduleId, patientName, patientPhone) {
    const schedule = ScheduleModel.getById(scheduleId);
    
    if (!schedule || schedule.remaining <= 0) {
      return { success: false, message: '号源不足' };
    }

    execute(
      'INSERT INTO appointments (schedule_id, patient_name, patient_phone, status) VALUES (?, ?, ?, ?)',
      [scheduleId, patientName, patientPhone, 'pending']
    );
    
    ScheduleModel.updateRemaining(scheduleId, -1);
    
    return { success: true, id: getLastInsertId() };
  },

  getByPatientPhone(patientPhone) {
    return runQuery(`
      SELECT a.*, s.date, s.time_slot, d.name as doctor_name, dept.name as department_name,
             (SELECT COUNT(*) FROM appointments a2 
              LEFT JOIN schedules s2 ON a2.schedule_id = s2.id
              WHERE a2.status = 'pending' 
              AND s2.date = s.date 
              AND s2.doctor_id = s.doctor_id
              AND a2.created_at < a.created_at) as queue_position
      FROM appointments a
      LEFT JOIN schedules s ON a.schedule_id = s.id
      LEFT JOIN doctors d ON s.doctor_id = d.id
      LEFT JOIN departments dept ON d.department_id = dept.id
      WHERE a.patient_phone = ?
      ORDER BY s.date DESC, s.time_slot DESC
    `, [patientPhone]);
  },

  getByDate(date) {
    return runQuery(`
      SELECT a.*, s.time_slot, d.name as doctor_name, dept.name as department_name
      FROM appointments a
      LEFT JOIN schedules s ON a.schedule_id = s.id
      LEFT JOIN doctors d ON s.doctor_id = d.id
      LEFT JOIN departments dept ON d.department_id = dept.id
      WHERE s.date = ?
      ORDER BY s.time_slot, a.created_at
    `, [date]);
  },

  getTodayQueue() {
    const today = new Date().toISOString().split('T')[0];
    return runQuery(`
      SELECT a.*, s.time_slot, d.name as doctor_name, dept.name as department_name, s.doctor_id
      FROM appointments a
      LEFT JOIN schedules s ON a.schedule_id = s.id
      LEFT JOIN doctors d ON s.doctor_id = d.id
      LEFT JOIN departments dept ON d.department_id = dept.id
      WHERE s.date = ? AND a.status IN ('pending', 'in_progress')
      ORDER BY s.time_slot, a.created_at
    `, [today]);
  },

  getById(id) {
    const result = runQuery(`
      SELECT a.*, s.date, s.time_slot, d.name as doctor_name, dept.name as department_name, s.doctor_id
      FROM appointments a
      LEFT JOIN schedules s ON a.schedule_id = s.id
      LEFT JOIN doctors d ON s.doctor_id = d.id
      LEFT JOIN departments dept ON d.department_id = dept.id
      WHERE a.id = ?
    `, [id]);
    return result.length > 0 ? result[0] : null;
  },

  hasInProgressAppointment(doctorId, excludeAppointmentId = null) {
    const today = new Date().toISOString().split('T')[0];
    let query = `
      SELECT COUNT(*) as count
      FROM appointments a
      LEFT JOIN schedules s ON a.schedule_id = s.id
      WHERE s.date = ? AND s.doctor_id = ? AND a.status = 'in_progress'
    `;
    const params = [today, doctorId];
    
    if (excludeAppointmentId) {
      query += ' AND a.id != ?';
      params.push(excludeAppointmentId);
    }
    
    const result = runQuery(query, params);
    return result[0].count > 0;
  },

  callNumber(id) {
    const appointment = this.getById(id);
    
    if (!appointment) {
      return { success: false, message: '预约不存在' };
    }
    
    if (appointment.status !== 'pending') {
      return { success: false, message: '只有待就诊的预约可以叫号' };
    }
    
    if (this.hasInProgressAppointment(appointment.doctor_id, id)) {
      return { success: false, message: '该医生已有患者正在就诊中' };
    }

    execute('UPDATE appointments SET status = ? WHERE id = ?', ['in_progress', id]);
    
    return { success: true };
  },

  cancel(id) {
    const appointment = this.getById(id);
    
    if (!appointment || appointment.status !== 'pending') {
      return { success: false, message: '只有待就诊的预约可以取消' };
    }

    execute('UPDATE appointments SET status = ? WHERE id = ?', ['cancelled', id]);
    ScheduleModel.updateRemaining(appointment.schedule_id, 1);
    
    return { success: true };
  },

  complete(id) {
    const appointment = this.getById(id);
    
    if (!appointment) {
      return { success: false, message: '预约不存在' };
    }

    execute('UPDATE appointments SET status = ? WHERE id = ?', ['completed', id]);
    
    return { success: true };
  }
};
