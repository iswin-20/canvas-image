import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true,
  auth: {
    user: 'leid0711@gmail.com',
    pass: process.env.SMTP_PASS || '',
  },
});

export async function sendVerificationCode(email, code, type) {
  const subject = type === 'register' ? '注册验证码' : '密码重置验证码';
  const info = await transporter.sendMail({
    from: '"Infinite Canvas" <leid0711@gmail.com>',
    to: email,
    subject: `${subject} - Infinite Canvas`,
    html: `
      <div style="max-width:400px;margin:0 auto;padding:32px;font-family:Arial,sans-serif">
        <h2 style="color:#5e6ad2;margin-bottom:16px">Infinite Canvas</h2>
        <p>你的${subject}：</p>
        <div style="background:#f0f1ff;padding:20px;border-radius:8px;text-align:center;margin:24px 0">
          <span style="font-size:32px;font-weight:bold;letter-spacing:8px;color:#5e6ad2">${code}</span>
        </div>
        <p style="color:#888;font-size:12px">验证码 10 分钟内有效，请勿泄露。</p>
      </div>
    `,
  });
  console.log('Email sent:', info.messageId, 'to:', email);
}
