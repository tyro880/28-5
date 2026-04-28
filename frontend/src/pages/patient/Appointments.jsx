import { useState } from 'react';
import { 
  Card, 
  Table, 
  Button, 
  Input, 
  Space, 
  Tag, 
  message, 
  Popconfirm,
  Typography
} from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { patientApi } from '../../api/patient';

const { Title, Text } = Typography;

function getStatusTag(status, record) {
  switch (status) {
    case 'pending':
      const queuePosition = record.queue_position;
      if (queuePosition !== undefined && queuePosition !== null) {
        if (queuePosition === 0) {
          return (
            <Space>
              <Tag color="orange">待就诊</Tag>
              <Tag color="blue">下一位</Tag>
            </Space>
          );
        }
        return (
          <Space>
            <Tag color="orange">待就诊</Tag>
            <Tag color="cyan">前面还有 {queuePosition} 人</Tag>
          </Space>
        );
      }
      return <Tag color="orange">待就诊</Tag>;
    case 'in_progress':
      return <Tag color="blue" style={{ fontWeight: 'bold' }}>正在就诊</Tag>;
    case 'completed':
      return <Tag color="green">已完成</Tag>;
    case 'cancelled':
      return <Tag color="default">已取消</Tag>;
    default:
      return <Tag>{status}</Tag>;
  }
}

function Appointments() {
  const [phone, setPhone] = useState('');
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  async function handleSearch() {
    if (!phone || phone.length !== 11) {
      message.warning('请输入正确的手机号');
      return;
    }

    setLoading(true);
    try {
      const data = await patientApi.getAppointments(phone);
      setAppointments(data);
      setSearched(true);
    } catch (error) {
      message.error('查询失败：' + error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleCancel(id) {
    try {
      const result = await patientApi.cancelAppointment(id);
      if (result.success) {
        message.success('已取消预约');
        handleSearch();
      } else {
        message.error(result.message || '取消失败');
      }
    } catch (error) {
      message.error('取消失败：' + error.message);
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
      title: '医生',
      dataIndex: 'doctor_name',
      key: 'doctor_name',
    },
    {
      title: '科室',
      dataIndex: 'department_name',
      key: 'department_name',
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
      title: '患者姓名',
      dataIndex: 'patient_name',
      key: 'patient_name',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status, record) => getStatusTag(status, record),
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          {record.status === 'pending' && (
            <Popconfirm
              title="确认取消"
              description="确定要取消这个预约吗？"
              onConfirm={() => handleCancel(record.id)}
              okText="确认"
              cancelText="取消"
            >
              <Button type="link" danger size="small">
                取消预约
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Title level={3}>我的预约</Title>

      <Card style={{ marginBottom: 24 }}>
        <Space.Compact style={{ width: '100%', maxWidth: 500 }}>
          <Input
            placeholder="请输入预约时使用的手机号"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            maxLength={11}
            onPressEnter={handleSearch}
            prefix={<SearchOutlined />}
          />
          <Button type="primary" onClick={handleSearch} loading={loading}>
            查询
          </Button>
        </Space.Compact>
        <Text type="secondary" style={{ marginTop: 8, display: 'block' }}>
          提示：请输入预约时填写的手机号进行查询
        </Text>
      </Card>

      {searched && (
        <Card>
          <Table
            columns={columns}
            dataSource={appointments}
            rowKey="id"
            loading={loading}
            locale={{
              emptyText: '暂无预约记录'
            }}
          />
        </Card>
      )}

      {!searched && (
        <Card style={{ textAlign: 'center', color: '#999' }}>
          请输入手机号查询您的预约记录
        </Card>
      )}
    </div>
  );
}

export default Appointments;
