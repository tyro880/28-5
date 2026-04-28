import express from 'express';
import { DepartmentModel } from '../models/department.js';
import { DoctorModel } from '../models/doctor.js';
import { ScheduleModel } from '../models/schedule.js';
import { AppointmentModel } from '../models/appointment.js';

const router = express.Router();

router.get('/departments', (req, res) => {
  try {
    const departments = DepartmentModel.getAll();
    res.json({ success: true, data: departments });
  } catch (error) {
    console.error('获取科室列表失败:', error);
    res.status(500).json({ success: false, message: '获取科室列表失败' });
  }
});

router.get('/doctors', (req, res) => {
  try {
    const { departmentId } = req.query;
    let doctors;
    
    if (departmentId) {
      doctors = DoctorModel.getByDepartmentId(departmentId);
    } else {
      doctors = DoctorModel.getAll();
    }
    
    res.json({ success: true, data: doctors });
  } catch (error) {
    console.error('获取医生列表失败:', error);
    res.status(500).json({ success: false, message: '获取医生列表失败' });
  }
});

router.get('/doctors/:id/schedules', (req, res) => {
  try {
    const { id } = req.params;
    const schedules = ScheduleModel.getByDoctorId(id);
    res.json({ success: true, data: schedules });
  } catch (error) {
    console.error('获取医生排班失败:', error);
    res.status(500).json({ success: false, message: '获取医生排班失败' });
  }
});

router.get('/schedules/:id', (req, res) => {
  try {
    const { id } = req.params;
    const schedule = ScheduleModel.getById(id);
    
    if (!schedule) {
      return res.status(404).json({ success: false, message: '排班不存在' });
    }
    
    res.json({ success: true, data: schedule });
  } catch (error) {
    console.error('获取排班详情失败:', error);
    res.status(500).json({ success: false, message: '获取排班详情失败' });
  }
});

router.post('/appointments', (req, res) => {
  try {
    const { scheduleId, patientName, patientPhone } = req.body;
    
    if (!scheduleId || !patientName || !patientPhone) {
      return res.status(400).json({ 
        success: false, 
        message: '请提供完整的预约信息（scheduleId, patientName, patientPhone）' 
      });
    }
    
    const result = AppointmentModel.create(scheduleId, patientName, patientPhone);
    res.json(result);
  } catch (error) {
    console.error('创建预约失败:', error);
    res.status(500).json({ success: false, message: '创建预约失败' });
  }
});

router.get('/appointments', (req, res) => {
  try {
    const { patientPhone } = req.query;
    
    if (!patientPhone) {
      return res.status(400).json({ 
        success: false, 
        message: '请提供 patientPhone 参数' 
      });
    }
    
    const appointments = AppointmentModel.getByPatientPhone(patientPhone);
    res.json({ success: true, data: appointments });
  } catch (error) {
    console.error('获取预约列表失败:', error);
    res.status(500).json({ success: false, message: '获取预约列表失败' });
  }
});

router.post('/appointments/:id/cancel', (req, res) => {
  try {
    const { id } = req.params;
    const result = AppointmentModel.cancel(id);
    res.json(result);
  } catch (error) {
    console.error('取消预约失败:', error);
    res.status(500).json({ success: false, message: '取消预约失败' });
  }
});

export default router;
