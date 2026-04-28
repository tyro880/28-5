import { useState, useEffect } from 'react';
import { 
  Card, 
  Row, 
  Col, 
  Select, 
  DatePicker, 
  Table, 
  Button, 
  Modal, 
  Form, 
  Input, 
  message, 
  Tag,
  Divider,
  Typography
} from 'antd';
import { patientApi } from '../../api/patient';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Option } = Select;

function Home() {
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    loadDepartments();
  }, []);

  useEffect(() => {
    if (selectedDoctor) {
      loadDoctorSchedules(selectedDoctor);
    }
  }, [selectedDoctor]);

  async function loadDepartments() {
    try {
      const data = await patientApi.getDepartments();
      setDepartments(data);
    } catch (error) {
      message.error('加载科室列表失败');
    }
  }

  async function handleDepartmentChange(departmentId) {
    setSelectedDepartment(departmentId);
    setSelectedDoctor(null);
    setSchedules([]);
    
    try {
      const data = await patientApi.getDoctors(departmentId);
      setDoctors(data);
    } catch (error) {
      message.error('加载医生列表失败');
    }
  }

  function handleDoctorChange(doctorId) {
    setSelectedDoctor(doctorId);
  }

  async function loadDoctorSchedules(doctorId) {
    try {
      const data = await patientApi.getDoctorSchedules(doctorId);
      setSchedules(data);
    } catch (error) {
      message.error('加载排班信息失败');
    }
  }

  function handleBook(schedule) {
    if (schedule.remaining <= 0) {
      message.warning('该时段号源已满');
      return;
    }
    setSelectedSchedule(schedule);
    setIsModalOpen(true);
  }

  async function handleSubmit(values) {
    setLoading(true);
    try {
      const result = await patientApi.createAppointment(
        selectedSchedule.id,
        values.patientName,
        values.patientPhone
      );
      
      if (result.success) {
        message.success('预约成功！', 3);
        setIsModalOpen(false);
        form.resetFields();
        loadDoctorSchedules(selectedDoctor);
      } else {
        message.error(result.message || '预约失败');
      }
    } catch (error) {
      message.error('预约失败：' + error.message);
    } finally {
      setLoading(false);
    }
  }

  const groupedSchedules = schedules.reduce((acc, schedule) => {
    if (!acc[schedule.date]) {
      acc[schedule.date] = [];
    }
    acc[schedule.date].push(schedule);
    return acc;
  }, {});

  const columns = [
    {
      title: '时段',
      dataIndex: 'time_slot',
      key: 'time_slot',
    },
    {
      title: '可约人数',
      dataIndex: 'max_capacity',
      key: 'max_capacity',
    },
    {
      title: '剩余号源',
      dataIndex: 'remaining',
      key: 'remaining',
      render: (remaining) => (
        <Tag color={remaining > 0 ? 'green' : 'red'}>
          {remaining > 0 ? `剩余 ${remaining} 个` : '已满'}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Button
          type="primary"
          size="small"
          disabled={record.remaining <= 0}
          onClick={() => handleBook(record)}
        >
          预约
        </Button>
      ),
    },
  ];

  return (
    <div>
      <Title level={3}>预约挂号</Title>
      
      <Card>
        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col span={8}>
            <Text strong>选择科室：</Text>
            <Select
              style={{ width: '100%', marginTop: 8 }}
              placeholder="请选择科室"
              value={selectedDepartment}
              onChange={handleDepartmentChange}
            >
              {departments.map(dept => (
                <Option key={dept.id} value={dept.id}>
                  {dept.name}
                </Option>
              ))}
            </Select>
          </Col>
          
          <Col span={8}>
            <Text strong>选择医生：</Text>
            <Select
              style={{ width: '100%', marginTop: 8 }}
              placeholder="请先选择科室"
              value={selectedDoctor}
              onChange={handleDoctorChange}
              disabled={!selectedDepartment}
            >
              {doctors.map(doctor => (
                <Option key={doctor.id} value={doctor.id}>
                  {doctor.name} - {doctor.title}
                </Option>
              ))}
            </Select>
          </Col>
        </Row>

        {selectedDoctor && schedules.length > 0 && (
          <>
            <Divider />
            <Title level={5}>可预约时段</Title>
            {Object.keys(groupedSchedules).sort().map(date => (
              <div key={date} style={{ marginBottom: 24 }}>
                <Tag color="blue" style={{ fontSize: 14, marginBottom: 16 }}>
                  {date} ({dayjs(date).format('dddd')})
                </Tag>
                <Table
                  dataSource={groupedSchedules[date]}
                  columns={columns}
                  rowKey="id"
                  pagination={false}
                  size="small"
                />
              </div>
            ))}
          </>
        )}

        {selectedDoctor && schedules.length === 0 && (
          <Card style={{ textAlign: 'center', color: '#999' }}>
            该医生暂无排班信息
          </Card>
        )}

        {!selectedDoctor && (
          <Card style={{ textAlign: 'center', color: '#999' }}>
            请先选择科室和医生
          </Card>
        )}
      </Card>

      <Modal
        title="确认预约"
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
      >
        {selectedSchedule && (
          <div>
            <Card size="small" style={{ marginBottom: 16 }}>
              <p><strong>医生：</strong>{selectedSchedule.doctor_name}</p>
              <p><strong>科室：</strong>{selectedSchedule.department_name}</p>
              <p><strong>日期：</strong>{selectedSchedule.date}</p>
              <p><strong>时段：</strong>{selectedSchedule.time_slot}</p>
              <p><strong>剩余号源：</strong>{selectedSchedule.remaining} 个</p>
            </Card>

            <Form
              form={form}
              layout="vertical"
              onFinish={handleSubmit}
            >
              <Form.Item
                name="patientName"
                label="患者姓名"
                rules={[{ required: true, message: '请输入患者姓名' }]}
              >
                <Input placeholder="请输入患者姓名" />
              </Form.Item>

              <Form.Item
                name="patientPhone"
                label="联系电话"
                rules={[
                  { required: true, message: '请输入联系电话' },
                  { pattern: /^1\d{10}$/, message: '请输入正确的手机号' }
                ]}
              >
                <Input placeholder="请输入手机号" maxLength={11} />
              </Form.Item>

              <Form.Item>
                <Button type="primary" htmlType="submit" loading={loading} block>
                  确认预约
                </Button>
              </Form.Item>
            </Form>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default Home;
