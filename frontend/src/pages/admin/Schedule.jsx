import { useState, useEffect } from 'react';
import { 
  Card, 
  Table, 
  Button, 
  Modal, 
  Form, 
  Select, 
  DatePicker, 
  InputNumber,
  message,
  Typography,
  Tag,
  Row,
  Col,
  Popconfirm
} from 'antd';
import { adminApi } from '../../api/admin';
import dayjs from 'dayjs';

const { Title } = Typography;
const { Option } = Select;

const TIME_SLOTS = [
  '08:00-09:00',
  '09:00-10:00',
  '10:00-11:00',
  '14:00-15:00',
  '15:00-16:00',
  '16:00-17:00',
];

function Schedule() {
  const [schedules, setSchedules] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    loadSchedules();
    loadDoctors();
  }, []);

  async function loadSchedules(date) {
    setLoading(true);
    try {
      const data = await adminApi.getSchedules(date);
      setSchedules(data);
    } catch (error) {
      message.error('加载排班列表失败');
    } finally {
      setLoading(false);
    }
  }

  async function loadDoctors() {
    try {
      const data = await adminApi.getDoctors();
      setDoctors(data);
    } catch (error) {
      message.error('加载医生列表失败');
    }
  }

  async function handleCreate(values) {
    setLoading(true);
    try {
      const result = await adminApi.createSchedule(
        values.doctorId,
        values.date.format('YYYY-MM-DD'),
        values.timeSlot,
        values.maxCapacity
      );
      
      if (result.success) {
        message.success('排班创建成功');
        setIsModalOpen(false);
        form.resetFields();
        loadSchedules();
      } else {
        message.error(result.message || '创建失败');
      }
    } catch (error) {
      message.error('创建失败：' + error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id) {
    try {
      const result = await adminApi.deleteSchedule(id);
      if (result.success) {
        message.success('排班已删除');
        loadSchedules();
      } else {
        message.error(result.message || '删除失败');
      }
    } catch (error) {
      message.error('删除失败：' + error.message);
    }
  }

  function handleDateChange(date) {
    if (date) {
      loadSchedules(date.format('YYYY-MM-DD'));
    } else {
      loadSchedules();
    }
  }

  const groupedDoctors = doctors.reduce((acc, doctor) => {
    if (!acc[doctor.department_name]) {
      acc[doctor.department_name] = [];
    }
    acc[doctor.department_name].push(doctor);
    return acc;
  }, {});

  const columns = [
    {
      title: '科室',
      dataIndex: 'department_name',
      key: 'department_name',
    },
    {
      title: '医生',
      dataIndex: 'doctor_name',
      key: 'doctor_name',
    },
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
    },
    {
      title: '时段',
      dataIndex: 'time_slot',
      key: 'time_slot',
    },
    {
      title: '最大可约',
      dataIndex: 'max_capacity',
      key: 'max_capacity',
    },
    {
      title: '剩余号源',
      dataIndex: 'remaining',
      key: 'remaining',
      render: (remaining, record) => (
        <Tag color={remaining > 0 ? 'green' : 'red'}>
          {remaining > 0 ? `剩余 ${remaining}` : '已满'}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Popconfirm
          title="确认删除"
          description="确定要删除这个排班吗？"
          onConfirm={() => handleDelete(record.id)}
          okText="确认"
          cancelText="取消"
        >
          <Button type="link" danger size="small">
            删除
          </Button>
        </Popconfirm>
      ),
    },
  ];

  return (
    <div>
      <Title level={3}>排班管理</Title>

      <Card>
        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col span={12}>
            <DatePicker 
              placeholder="选择日期查看排班" 
              style={{ width: 200 }}
              onChange={handleDateChange}
              allowClear
            />
          </Col>
          <Col span={12} style={{ textAlign: 'right' }}>
            <Button type="primary" onClick={() => setIsModalOpen(true)}>
              新增排班
            </Button>
          </Col>
        </Row>

        <Table
          columns={columns}
          dataSource={schedules}
          rowKey="id"
          loading={loading}
          locale={{
            emptyText: '暂无排班数据'
          }}
        />
      </Card>

      <Modal
        title="新增排班"
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        width={500}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreate}
        >
          <Form.Item
            name="doctorId"
            label="选择医生"
            rules={[{ required: true, message: '请选择医生' }]}
          >
            <Select placeholder="请选择医生">
              {Object.keys(groupedDoctors).map(deptName => (
                <Select.OptGroup key={deptName} label={deptName}>
                  {groupedDoctors[deptName].map(doctor => (
                    <Option key={doctor.id} value={doctor.id}>
                      {doctor.name} - {doctor.title}
                    </Option>
                  ))}
                </Select.OptGroup>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="date"
            label="选择日期"
            rules={[{ required: true, message: '请选择日期' }]}
          >
            <DatePicker 
              style={{ width: '100%' }}
              disabledDate={(current) => current && current < dayjs().startOf('day')}
            />
          </Form.Item>

          <Form.Item
            name="timeSlot"
            label="选择时段"
            rules={[{ required: true, message: '请选择时段' }]}
          >
            <Select placeholder="请选择时段">
              {TIME_SLOTS.map(slot => (
                <Option key={slot} value={slot}>
                  {slot}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="maxCapacity"
            label="最大可约人数"
            rules={[{ required: true, message: '请输入最大可约人数' }]}
            initialValue={10}
          >
            <InputNumber 
              min={1} 
              max={50}
              style={{ width: '100%' }}
              placeholder="请输入最大可约人数"
            />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} block>
              创建排班
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default Schedule;
