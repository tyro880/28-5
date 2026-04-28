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
      SELECT a.*, s.date, s.time_slot, d.name as doctor_name, dept.name as department_name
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

  getById(id) {
    const result = runQuery(`
      SELECT a.*, s.date, s.time_slot, d.name as doctor_name, dept.name as department_name
      FROM appointments a
      LEFT JOIN schedules s ON a.schedule_id = s.id
      LEFT JOIN doctors d ON s.doctor_id = d.id
      LEFT JOIN departments dept ON d.department_id = dept.id
      WHERE a.id = ?
    `, [id]);
    return result.length > 0 ? result[0] : null;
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
