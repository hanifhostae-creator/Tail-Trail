require('dotenv').config();

const env = (k, d = '') => (process.env[k] ?? d).toString().trim();

module.exports = {
  port: Number(env('PORT', '3000')),
  production: env('NODE_ENV') === 'production',
  appUrl: env('APP_URL').replace(/\/+$/, ''),
  db: {
    host: env('DB_HOST', 'localhost'),
    port: Number(env('DB_PORT', '3306')),
    user: env('DB_USER'),
    password: env('DB_PASSWORD'),
    database: env('DB_NAME'),
  },
  jwtSecret: env('JWT_SECRET'),
  admin: { email: env('ADMIN_EMAIL'), password: env('ADMIN_PASSWORD') },
  stripe: { secret: env('STRIPE_SECRET_KEY'), webhookSecret: env('STRIPE_WEBHOOK_SECRET') },
  paypal: { clientId: env('PAYPAL_CLIENT_ID'), secret: env('PAYPAL_CLIENT_SECRET'), mode: env('PAYPAL_MODE', 'sandbox') },
  smtp: {
    host: env('SMTP_HOST'),
    port: Number(env('SMTP_PORT', '465')),
    user: env('SMTP_USER'),
    password: env('SMTP_PASSWORD'),
    from: env('MAIL_FROM') || env('SMTP_USER'),
  },
  notifyEmail: env('ORDER_NOTIFY_EMAIL'),
  uploadDir: env('UPLOAD_DIR', require('path').join(__dirname, '..', 'uploads')),
};
