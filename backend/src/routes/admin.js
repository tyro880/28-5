import express from 'express';
import { AppointmentModel } from '../models/appointment.js';
import { ScheduleModel } from '../models/schedule.js';
import { DoctorModel } from '../models/doctor.js';
import { DepartmentModel } from '../models/department.js';

const router = express.Router();

router.get('/appointments', (req, res) => {
  try {
    const { date } = req.query;
    
    if (!date) {
      return res.status(400).json({ 
        success: false, 
        message: '请提供 date 参数' 
      });
    }
    
    const appointments = AppointmentModel.getByDate(date);
    res.json({ success: true, data: appointments });
  } catch (error) {
    console.error('获取预约列表失败:', error);
    res.status(500).json({ success: false, message: '获取预约列表失败' });
  }
});

router.post('/appointments/:id/complete', (req, res) => {
  try {
    const { id } = req.params;
    const result = AppointmentModel.complete(id);
    res.json(result);
  } catch (error) {
    console.error('完成预约失败:', error);
    res.status(500).json({ success: false, message: '完成预约失败' });
  }
});

router.post('/appointments/:id/call', (req, res) => {
  try {
    const { id } = req.params;
    const result = AppointmentModel.callNumber(id);
    res.json(result);
  } catch (error) {
    console.error('叫号失败:', error);
    res.status(500).json({ success: false, message: '叫号失败' });
  }
});

router.get('/today-queue', (req, res) => {
  try {
    const queue = AppointmentModel.getTodayQueue();
    res.json({ success: true, data: queue });
  } catch (error) {
    console.error('获取今日队列失败:', error);
    res.status(500).json({ success: false, message: '获取今日队列失败' });
  }
});

router.get('/schedules', (req, res) => {
  try {
    const { date } = req.query;
    let schedules;
    
    if (date) {
      schedules = ScheduleModel.getByDate(date);
    } else {
      const today = new Date().toISOString().split('T')[0];
      schedules = ScheduleModel.getByDate(today);
    }
    
    res.json({ success: true, data: schedules });
  } catch (error) {
    console.error('获取排班列表失败:', error);
    res.status(500).json({ success: false, message: '获取排班列表失败' });
  }
});

router.post('/schedules', (req, res) => {
  try {
    const { doctorId, date, timeSlot, maxCapacity } = req.body;
    
    if (!doctorId || !date || !timeSlot || !maxCapacity) {
      return res.status(400).json({ 
        success: false, 
        message: '请提供完整的排班信息（doctorId, date, timeSlot, maxCapacity）' 
      });
    }
    
    const scheduleId = ScheduleModel.create(doctorId, date, timeSlot, maxCapacity);
    res.json({ success: true, id: scheduleId });
  } catch (error) {
    console.error('创建排班失败:', error);
    if (error.message && error.message.includes('UNIQUE constraint')) {
      return res.status(400).json({ success: false, message: '该医生在该日期时段已有排班' });
    }
    res.status(500).json({ success: false, message: '创建排班失败' });
  }
});

router.delete('/schedules/:id', (req, res) => {
  try {
    const { id } = req.params;
    const result = ScheduleModel.delete(id);
    res.json(result);
  } catch (error) {
    console.error('删除排班失败:', error);
    res.status(500).json({ success: false, message: '删除排班失败' });
  }
});

router.get('/doctors', (req, res) => {
  try {
    const doctors = DoctorModel.getAll();
    res.json({ success: true, data: doctors });
  } catch (error) {
    console.error('获取医生列表失败:', error);
    res.status(500).json({ success: false, message: '获取医生列表失败' });
  }
});

router.get('/departments', (req, res) => {
  try {
    const departments = DepartmentModel.getAll();
    res.json({ success: true, data: departments });
  } catch (error) {
    console.error('获取科室列表失败:', error);
    res.status(500).json({ success: false, message: '获取科室列表失败' });
  }
});

export default router;
