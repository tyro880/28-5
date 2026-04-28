import initSqlJs from 'sql.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.resolve(__dirname, '../../../hospital.db');

let db = null;

async function initDatabase() {
  const SQL = await initSqlJs();
  
  console.log(`数据库路径: ${DB_PATH}`);
  const dbExists = fs.existsSync(DB_PATH);
  
  if (dbExists) {
    console.log('发现已存在的数据库文件，正在加载...');
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
    console.log('数据库加载成功！');
    
    const tables = db.exec("SELECT name FROM sqlite_master WHERE type='table'");
    if (tables.length > 0) {
      console.log('已加载的表:', tables[0].values.map(v => v[0]).join(', '));
    }
    
    return db;
  }
  
  console.log('未找到数据库文件，创建新数据库...');
  db = new SQL.Database();
  
  createTables(db);
  insertMockData(db);
  
  saveDatabase(db);
  console.log('数据库初始化完成，mock 数据已插入');
  
  return db;
}

function createTables(db) {
  db.run(`
    CREATE TABLE departments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      description TEXT
    )
  `);

  db.run(`
    CREATE TABLE doctors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      department_id INTEGER,
      title TEXT,
      introduction TEXT,
      FOREIGN KEY (department_id) REFERENCES departments(id)
    )
  `);

  db.run(`
    CREATE TABLE schedules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      doctor_id INTEGER,
      date TEXT NOT NULL,
      time_slot TEXT NOT NULL,
      max_capacity INTEGER DEFAULT 10,
      remaining INTEGER DEFAULT 10,
      FOREIGN KEY (doctor_id) REFERENCES doctors(id),
      UNIQUE(doctor_id, date, time_slot)
    )
  `);

  db.run(`
    CREATE TABLE appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      schedule_id INTEGER,
      patient_name TEXT NOT NULL,
      patient_phone TEXT,
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (schedule_id) REFERENCES schedules(id)
    )
  `);

  console.log('表创建完成');
}

function insertMockData(db) {
  const departments = [
    { name: '内科', description: '内科疾病诊治' },
    { name: '外科', description: '外科手术及相关疾病' },
    { name: '儿科', description: '儿童健康及疾病诊治' }
  ];

  departments.forEach(dept => {
    db.run('INSERT INTO departments (name, description) VALUES (?, ?)', [dept.name, dept.description]);
  });

  const deptIds = {
    '内科': 1,
    '外科': 2,
    '儿科': 3
  };

  const doctors = [
    { name: '张医生', department: '内科', title: '主任医师', introduction: '从事内科临床工作20年' },
    { name: '李医生', department: '内科', title: '副主任医师', introduction: '擅长心血管疾病诊治' },
    { name: '王医生', department: '外科', title: '主任医师', introduction: '普外科专家，手术经验丰富' },
    { name: '赵医生', department: '外科', title: '主治医师', introduction: '擅长微创手术' },
    { name: '刘医生', department: '儿科', title: '主任医师', introduction: '儿科专家，儿童保健专家' },
    { name: '陈医生', department: '儿科', title: '副主任医师', introduction: '擅长儿童呼吸系统疾病' }
  ];

  doctors.forEach(doctor => {
    db.run(
      'INSERT INTO doctors (name, department_id, title, introduction) VALUES (?, ?, ?, ?)',
      [doctor.name, deptIds[doctor.department], doctor.title, doctor.introduction]
    );
  });

  const timeSlots = ['08:00-09:00', '09:00-10:00', '10:00-11:00', '14:00-15:00', '15:00-16:00'];
  
  const today = new Date();
  for (let day = 0; day < 5; day++) {
    const date = new Date(today);
    date.setDate(today.getDate() + day);
    const dateStr = date.toISOString().split('T')[0];
    
    for (let doctorId = 1; doctorId <= 6; doctorId++) {
      const slotsPerDay = Math.floor(Math.random() * 3) + 2;
      const selectedSlots = [];
      
      while (selectedSlots.length < slotsPerDay) {
        const slot = timeSlots[Math.floor(Math.random() * timeSlots.length)];
        if (!selectedSlots.includes(slot)) {
          selectedSlots.push(slot);
        }
      }
      
      selectedSlots.forEach(slot => {
        const capacity = Math.floor(Math.random() * 10) + 5;
        db.run(
          'INSERT INTO schedules (doctor_id, date, time_slot, max_capacity, remaining) VALUES (?, ?, ?, ?, ?)',
          [doctorId, dateStr, slot, capacity, capacity]
        );
      });
    }
  }

  console.log('Mock 数据插入完成');
}

function saveDatabase(dbInstance = null) {
  const dbToSave = dbInstance || getDb();
  if (!dbToSave) {
    console.warn('数据库未初始化，无法保存');
    return;
  }
  const data = dbToSave.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
  console.log(`数据库已保存到: ${DB_PATH}`);
}

function getDb() {
  return db;
}

function runQuery(sql, params = []) {
  const db = getDb();
  const stmt = db.prepare(sql);
  if (params.length > 0) {
    stmt.bind(params);
  }
  const results = [];
  while (stmt.step()) {
    const row = stmt.getAsObject();
    results.push(row);
  }
  stmt.free();
  return results;
}

function execute(sql, params = []) {
  const db = getDb();
  db.run(sql, params);
  saveDatabase(db);
}

function getLastInsertId() {
  const result = runQuery('SELECT last_insert_rowid() as id');
  return result[0]?.id || 0;
}

export { initDatabase, getDb, saveDatabase, runQuery, execute, getLastInsertId };
