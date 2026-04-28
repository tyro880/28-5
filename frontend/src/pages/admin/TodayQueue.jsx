import { useState, useEffect } from 'react';
import { 
  Card, 
  Table, 
  Button, 
  message, 
  Typography,
  Tag,
  Popconfirm,
  Space,
  Statistic,
  Row,
  Col
} from 'antd';
import { adminApi } from '../../api/admin';
import { SoundOutlined, CheckOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

function getStatusTag(status) {
  switch (status) {
    case 'pending':
      return <Tag color="orange">待就诊</Tag>;
    case 'in_progress':
      return <Tag color="blue" style={{ fontWeight: 'bold' }}>就诊中</Tag>;
    case 'completed':
      return <Tag color="green">已完成</Tag>;
    case 'cancelled':
      return <Tag color="default">已取消</Tag>;
    default:
      return <Tag>{status}</Tag>;
  }
}

function TodayQueue() {
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadTodayQueue();
  }, []);

  async function loadTodayQueue() {
    setLoading(true);
    try {
      const data = await adminApi.getTodayQueue();
      setQueue(data);
    } catch (error) {
      message.error('加载今日队列失败');
    } finally {
      setLoading(false);
    }
  }

  async function handleRefresh() {
    setRefreshing(true);
    try {
      await loadTodayQueue();
      message.success('刷新成功');
    } finally {
      setRefreshing(false);
    }
  }

  async function handleCallNumber(id) {
    try {
      const result = await adminApi.callNumber(id);
      if (result.success) {
        message.success('叫号成功');
        loadTodayQueue();
      } else {
        message.error(result.message || '叫号失败');
      }
    } catch (error) {
      message.error('操作失败：' + error.message);
    }
  }

  async function handleComplete(id) {
    try {
      const result = await adminApi.completeAppointment(id);
      if (result.success) {
        message.success('已标记为完成');
        loadTodayQueue();
      } else {
        message.error(result.message || '操作失败');
      }
    } catch (error) {
      message.error('操作失败：' + error.message);
    }
  }

  const inProgressCount = queue.filter(item => item.status === 'in_progress').length;
  const pendingCount = queue.filter(item => item.status === 'pending').length;

  const columns = [
    {
      title: '排队序号',
      key: 'queueNumber',
      width: 100,
      render: (_, record, index) => {
        if (record.status === 'in_progress') {
          return <Tag color="blue" style={{ fontWeight: 'bold' }}>当前</Tag>;
        }
        const sameDoctorQueue = queue.filter(
          item => item.doctor_id === record.doctor_id && item.status === 'pending'
        );
        const position = sameDoctorQueue.findIndex(item => item.id === record.id) + 1;
        return <Text strong>#{position}</Text>;
      },
    },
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
        <Space size="middle">
          {record.status === 'pending' && (
            <Popconfirm
              title="确认叫号"
              description="确定要叫此患者就诊吗？"
              onConfirm={() => handleCallNumber(record.id)}
              okText="确认"
              cancelText="取消"
            >
              <Button type="primary" size="small" icon={<SoundOutlined />}>
                叫号
              </Button>
            </Popconfirm>
          )}
          {record.status === 'in_progress' && (
            <Popconfirm
              title="确认完成"
              description="确定要将此预约标记为已完成吗？"
              onConfirm={() => handleComplete(record.id)}
              okText="确认"
              cancelText="取消"
            >
              <Button type="primary" size="small" icon={<CheckOutlined />}>
                完成就诊
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Title level={3}>今日叫号队列</Title>

      <Card style={{ marginBottom: 24 }}>
        <Row gutter={16}>
          <Col span={6}>
            <Statistic title="总待处理" value={queue.length} />
          </Col>
          <Col span={6}>
            <Statistic 
              title="就诊中" 
              value={inProgressCount} 
              valueStyle={{ color: '#1890ff' }} 
            />
          </Col>
          <Col span={6}>
            <Statistic 
              title="待就诊" 
              value={pendingCount} 
              valueStyle={{ color: '#fa8c16' }} 
            />
          </Col>
          <Col span={6}>
            <Button 
              type="primary" 
              onClick={handleRefresh} 
              loading={refreshing}
              style={{ marginTop: 20 }}
            >
              刷新队列
            </Button>
          </Col>
        </Row>
      </Card>

      <Card>
        <Table
          columns={columns}
          dataSource={queue}
          rowKey="id"
          loading={loading}
          locale={{
            emptyText: '今日暂无待处理的预约'
          }}
          rowClassName={(record) => {
            if (record.status === 'in_progress') {
              return 'highlight-row';
            }
            return '';
          }}
        />
      </Card>

      <style>{`
        .highlight-row {
          background-color: #e6f7ff !important;
        }
        .highlight-row:hover > td {
          background-color: #bae7ff !important;
        }
      `}</style>
    </div>
  );
}

export default TodayQueue;
