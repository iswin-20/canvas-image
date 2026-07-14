import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Input, message } from 'antd';
import { MailOutlined, LockOutlined } from '@ant-design/icons';
import { login } from '@/services/api/auth';
import { useAuthStore } from '@/stores/auth';

export default function LoginPage() {
  const navigate = useNavigate();
  const { checkAuth } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!email || !password) return message.warning('请填写完整');
    setLoading(true);
    try {
      await login(email, password);
      await checkAuth();
      message.success('登录成功');
      navigate('/');
    } catch (e: any) {
      message.error(e?.response?.data?.error || '登录失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div
        className="w-full max-w-[400px] rounded-2xl p-8"
        style={{
          background: 'rgba(255,255,255,0.04)',
          backdropFilter: 'blur(40px)',
          border: '1px solid rgba(255,255,255,0.08)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.3), 0 0 0 1px rgba(255,255,255,0.05) inset',
        }}
      >
        <h1 className="mb-1 text-center text-2xl font-bold text-white">欢迎回来</h1>
        <p className="mb-8 text-center text-sm text-white/40">登录 Infinite Canvas</p>

        <div className="space-y-4">
          <Input
            size="large"
            prefix={<MailOutlined className="text-white/30" />}
            placeholder="邮箱"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="auth-input"
          />
          <Input.Password
            size="large"
            prefix={<LockOutlined className="text-white/30" />}
            placeholder="密码"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onPressEnter={handleSubmit}
            className="auth-input"
          />
          <Button
            block
            size="large"
            type="primary"
            loading={loading}
            onClick={handleSubmit}
            className="!h-11 !rounded-lg !font-medium"
          >
            登录
          </Button>
          <div className="flex items-center justify-between text-sm">
            <Link to="/register" className="text-white/50 transition-colors hover:text-white/80">
              注册账号
            </Link>
            <Link to="/forgot-password" className="text-white/50 transition-colors hover:text-white/80">
              忘记密码
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
