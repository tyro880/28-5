import express from 'express';
import cors from 'cors';
import { initDatabase } from './db/init.js';
import patientRoutes from './routes/patient.js';
import adminRoutes from './routes/admin.js';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/patient', patientRoutes);
app.use('/api/admin', adminRoutes);

async function startServer() {
  try {
    console.log('正在初始化数据库...');
    await initDatabase();
    console.log('数据库初始化完成');

    app.listen(PORT, () => {
      console.log(`医院预约挂号系统后端服务已启动`);
      console.log(`服务地址: http://localhost:${PORT}`);
      console.log(`API 文档:`);
      console.log(`  - 患者端: http://localhost:${PORT}/api/patient`);
      console.log(`  - 管理端: http://localhost:${PORT}/api/admin`);
    });
  } catch (error) {
    console.error('服务器启动失败:', error);
    process.exit(1);
  }
}

startServer();
