import { useState, useEffect } from 'react';
import { 
  Card, 
  Table, 
  Button, 
  DatePicker, 
  message, 
  Typography,
  Tag,
  Popconfirm
} from 'antd';
import { adminApi } from '../../api/admin';
import dayjs from 'dayjs';

const { Title } = Typography;

function getStatusTag(status) {
  switch (status) {
    case 'pending':
      return <Tag color="orange">待就诊</Tag>;
    case 'completed':
      return <Tag color="green">已完成</Tag>;
    case 'cancelled':
      return <Tag color="default">已取消</Tag>;
    default:
      return <Tag>{status}</Tag>;
  }
}

function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState(dayjs());

  useEffect(() => {
    loadAppointments(selectedDate.format('YYYY-MM-DD'));
  }, []);

  async function loadAppointments(date) {
    setLoading(true);
    try {
      const data = await adminApi.getAppointments(date);
      setAppointments(data);
    } catch (error) {
      message.error('加载预约列表失败');
    } finally {
      setLoading(false);
    }
  }

  function handleDateChange(date) {
    if (date) {
      setSelectedDate(date);
      loadAppointments(date.format('YYYY-MM-DD'));
    }
  }

  async function handleComplete(id) {
    try {
      const result = await adminApi.completeAppointment(id);
      if (result.success) {
        message.success('已标记为完成');
        loadAppointments(selectedDate.format('YYYY-MM-DD'));
      } else {
        message.error(result.message || '操作失败');
      }
    } catch (error) {
      message.error('操作失败：' + error.message);
    }
  }

  const columns = [
    {
      title: '预约单号',
      dataIndex: 'id',
      key: 'id',
      width: 100,
    },
    {
      title: '患者姓名',
      dataIndex: 'patient_name',
      key: 'patient_name',
    },
    {
      title: '联系电话',
      dataIndex: 'patient_phone',
      key: 'patient_phone',
    },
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
      title: '时段',
      dataIndex: 'time_slot',
      key: 'time_slot',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => getStatusTag(status),
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        record.status === 'pending' ? (
          <Popconfirm
            title="确认完成"
            description="确定要将此预约标记为已完成吗？"
            onConfirm={() => handleComplete(record.id)}
            okText="确认"
            cancelText="取消"
          >
            <Button type="primary" size="small">
              标记完成
            </Button>
          </Popconfirm>
        ) : null
      ),
    },
  ];

  return (
    <div>
      <Title level={3}>每日预约患者列表</Title>

      <Card>
        <div style={{ marginBottom: 24 }}>
          <DatePicker 
            value={selectedDate}
            onChange={handleDateChange}
            style={{ width: 200 }}
          />
        </div>

        <Table
          columns={columns}
          dataSource={appointments}
          rowKey="id"
          loading={loading}
          locale={{
            emptyText: '当日暂无预约记录'
          }}
        />
      </Card>
    </div>
  );
}

export default Appointments;
