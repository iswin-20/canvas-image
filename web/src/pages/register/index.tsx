import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Input, message } from 'antd';
import { MailOutlined, LockOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
import { sendCode, register as registerApi } from '@/services/api/auth';
import { useAuthStore } from '@/stores/auth';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { checkAuth } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    if (countdown > 0) {
      const t = setTimeout(() => setCountdown(c => c - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [countdown]);

  const handleSendCode = async () => {
    if (!email) return message.warning('请输入邮箱');
    setSending(true);
    try {
      await sendCode(email, 'register');
      setCountdown(60);
      message.success('验证码已发送');
    } catch (e: any) {
      message.error(e?.response?.data?.error || '发送失败');
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = async () => {
    if (!email || !password || !code) return message.warning('请填写完整');
    if (password.length < 6) return message.warning('密码至少 6 位');
    setLoading(true);
    try {
      await registerApi(email, password, code);
      await checkAuth();
      message.success('注册成功');
      navigate('/');
    } catch (e: any) {
      message.error(e?.response?.data?.error || '注册失败');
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
        <h1 className="mb-1 text-center text-2xl font-bold text-white">创建账号</h1>
        <p className="mb-8 text-center text-sm text-white/40">免费注册 Infinite Canvas</p>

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
            placeholder="密码（至少 6 位）"
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="auth-input"
          />
          <div className="flex gap-3">
            <Input
              size="large"
              prefix={<SafetyCertificateOutlined className="text-white/30" />}
              placeholder="验证码"
              value={code}
              onChange={e => setCode(e.target.value)}
              className="auth-input flex-1"
            />
            <Button
              size="large"
              disabled={countdown > 0}
              loading={sending}
              onClick={handleSendCode}
              className="!h-11 !rounded-lg !px-4 !text-sm"
            >
              {countdown > 0 ? `${countdown}s` : '获取验证码'}
            </Button>
          </div>
          <Button
            block
            size="large"
            type="primary"
            loading={loading}
            onClick={handleSubmit}
            className="!h-11 !rounded-lg !font-medium"
          >
            注册
          </Button>
          <div className="text-center text-sm">
            <Link to="/login" className="text-white/50 transition-colors hover:text-white/80">
              已有账号？去登录
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
