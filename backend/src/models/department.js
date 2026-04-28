import { runQuery } from '../db/init.js';

export const DepartmentModel = {
  getAll() {
    return runQuery('SELECT * FROM departments');
  },

  getById(id) {
    const result = runQuery('SELECT * FROM departments WHERE id = ?', [id]);
    return result.length > 0 ? result[0] : null;
  }
};
