import { runQuery } from '../db/init.js';

export const DoctorModel = {
  getAll() {
    return runQuery(`
      SELECT d.*, dept.name as department_name 
      FROM doctors d 
      LEFT JOIN departments dept ON d.department_id = dept.id
    `);
  },

  getByDepartmentId(departmentId) {
    return runQuery(`
      SELECT d.*, dept.name as department_name 
      FROM doctors d 
      LEFT JOIN departments dept ON d.department_id = dept.id
      WHERE d.department_id = ?
    `, [departmentId]);
  },

  getById(id) {
    const result = runQuery(`
      SELECT d.*, dept.name as department_name 
      FROM doctors d 
      LEFT JOIN departments dept ON d.department_id = dept.id
      WHERE d.id = ?
    `, [id]);
    return result.length > 0 ? result[0] : null;
  }
};
