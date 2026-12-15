# Tail Trail store

Online pet supply store for Tail Trail® (Reg. No. TMA 1,376,011): dogs and cats, shipping across Canada and to the United States.

- **Storefront:** home, shop and filters, product pages, slide-out cart, one-page checkout, order confirmation, order tracking.
- **Admin panel** at `/admin/`: dashboard, orders (status, carrier, tracking number, shipping emails), products (photo upload, sizes, stock), customers and newsletter list, discount codes, shipping methods and free-shipping limits, payment methods, store settings, admin users.
- **Payments:** Stripe Checkout (cards, Apple Pay, Google Pay), PayPal, Interac e-Transfer.
- **Canadian sales tax** by province (GST, HST, PST, QST), worked out on the server.
- **Stack:** Node.js 18+ with Express, MySQL or MariaDB. The tables are created automatically on first start, with 20 starter products.

## Run it on your computer

```bash
npm install
cp .env.example .env   # then fill in the database and admin values
npm start              # http://localhost:3000, admin at /admin/
```

## Put it live on Hostinger

You need a plan that includes **Node.js apps** (Business or Cloud web hosting, or a VPS).

1. **Create the database.** hPanel → Databases → MySQL Databases. Pick a database name, user and password, and note all three. The full names start with your account prefix, like `u123456789_tailtrail`.
2. **Create the Node.js app.** hPanel → Websites → Add website → Node.js app → Import Git repository → `Tail-Trail`, and choose the branch that holds this code.
3. **Build settings:** framework *Express* (or *Other*), Node version 20 or 22, entry file `server.js`, install command `npm install`, start command `npm start`. No build command is needed.
4. **Environment variables:** add every line from `.env.example` with your real values. At the least you need `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `APP_URL`. Try `DB_HOST=localhost` first. If the app log says it can’t connect, use the MySQL host shown in hPanel’s database list instead.
5. **Deploy.** The log should show `Seeded 20 starter products`, `Created admin account …` and `Tail Trail running`.
6. **Sign in** at `https://your-domain/admin/` and check the Payments page: each connection shows whether its keys are set.
7. **Domain:** connect `tailtrail.co` to the app in hPanel and switch on SSL. Then set `APP_URL=https://tailtrail.co` and redeploy.

### Payments

- **Stripe:** add `STRIPE_SECRET_KEY` (start with `sk_test_…`, switch to `sk_live_…` when you go live). In Stripe → Developers → Webhooks, add the endpoint `https://your-domain/api/webhooks/stripe` with the events `checkout.session.completed` and `checkout.session.async_payment_succeeded`, then put its signing secret in `STRIPE_WEBHOOK_SECRET`. Turn on Apple Pay and Google Pay under Stripe → Settings → Payment methods.
- **PayPal:** create an app at developer.paypal.com and set `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET` and `PAYPAL_MODE` (`sandbox` while testing, `live` after).
- **Interac e-Transfer:** in Admin → Payments, enter the email that receives e-Transfers. When the money arrives, open the order and set its status to **Paid**. That takes the stock and emails the customer.

### Emails

Create a mailbox such as `orders@tailtrail.co` in hPanel → Emails, then set `SMTP_HOST=smtp.hostinger.com`, `SMTP_PORT=465`, `SMTP_USER` and `SMTP_PASSWORD`. Customers then get an order confirmation, e-Transfer instructions, and a shipping email with the tracking link. You get an alert for each new order.

### Shipping

Rates and delivery times are set in Admin → Shipping. Buy labels in your Canada Post, Purolator or UPS business account, then paste the tracking number into the order. The customer is emailed and can follow the parcel on `/#track`.

## Notes

- Product photos are saved in `uploads/` (or `UPLOAD_DIR`). Keep a copy of your photos: if your host replaces the app folder on redeploy, set `UPLOAD_DIR` to a folder outside it.
- Totals, tax, stock and discounts are always worked out on the server. The prices a browser sends are ignored.
- Only Stripe and PayPal handle card and account details. The store never sees or stores a card number.
