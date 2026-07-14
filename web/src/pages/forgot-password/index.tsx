import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button, Input, message } from 'antd';
import { MailOutlined, LockOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
import { sendCode, resetPassword } from '@/services/api/auth';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<'email' | 'reset'>('email');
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
      await sendCode(email, 'forgot');
      setCountdown(60);
      setStep('reset');
      message.success('验证码已发送');
    } catch (e: any) {
      message.error(e?.response?.data?.error || '发送失败');
    } finally {
      setSending(false);
    }
  };

  const handleReset = async () => {
    if (!code || !password) return message.warning('请填写完整');
    if (password.length < 6) return message.warning('密码至少 6 位');
    setLoading(true);
    try {
      await resetPassword(email, code, password);
      message.success('密码重置成功，请登录');
      window.location.href = '/login';
    } catch (e: any) {
      message.error(e?.response?.data?.error || '重置失败');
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
        <h1 className="mb-1 text-center text-2xl font-bold text-white">找回密码</h1>
        <p className="mb-8 text-center text-sm text-white/40">
          {step === 'email' ? '输入注册邮箱获取验证码' : '设置新密码'}
        </p>

        <div className="space-y-4">
          {step === 'email' ? (
            <>
              <Input
                size="large"
                prefix={<MailOutlined className="text-white/30" />}
                placeholder="注册邮箱"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="auth-input"
              />
              <Button
                block
                size="large"
                type="primary"
                loading={sending}
                onClick={handleSendCode}
                className="!h-11 !rounded-lg !font-medium"
              >
                获取验证码
              </Button>
            </>
          ) : (
            <>
              <Input
                size="large"
                prefix={<SafetyCertificateOutlined className="text-white/30" />}
                placeholder="验证码"
                value={code}
                onChange={e => setCode(e.target.value)}
                className="auth-input"
              />
              <Input.Password
                size="large"
                prefix={<LockOutlined className="text-white/30" />}
                placeholder="新密码（至少 6 位）"
                value={password}
                onChange={e => setPassword(e.target.value)}
                onPressEnter={handleReset}
                className="auth-input"
              />
              <Button
                block
                size="large"
                type="primary"
                loading={loading}
                onClick={handleReset}
                className="!h-11 !rounded-lg !font-medium"
              >
                重置密码
              </Button>
              {countdown === 0 && (
                <Button block type="link" size="small" onClick={handleSendCode} loading={sending}>
                  重新发送验证码
                </Button>
              )}
            </>
          )}
          <div className="text-center text-sm">
            <Link to="/login" className="text-white/50 transition-colors hover:text-white/80">
              返回登录
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
