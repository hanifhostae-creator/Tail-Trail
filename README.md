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
npm start              # http://localhost:3000, opens the setup page first
```

You can also copy `.env.example` to `.env` and fill it in instead of using the setup page.

## Put it live on Hostinger

You need a plan that includes **Node.js apps** (Business or Cloud web hosting, or a VPS). No environment variables are needed: the store asks for everything in the browser.

1. **Create the database.** hPanel → Databases → MySQL Databases. Pick a database name, user and password, and note all three. The full names start with your account prefix, like `u123456789_tailtrail`.
2. **Create the Node.js app.** hPanel → Websites → Add website → Node.js app → Import Git repository → `Tail-Trail`, branch `main`.
3. **Build settings:** framework *Express* (or *Other*), Node version 20 or 22, entry file `server.js`, install command `npm install`, start command `npm start`. Leave environment variables empty.
4. **Deploy**, then open the site. It goes to `/setup/`.
5. **Fill in the setup page:** the database name, user and password from step 1 (host `localhost`, port `3306`), your admin email and password, and `https://tailtrail.co`. Press *Connect and finish setup*. The page tells you if the database details are wrong.
6. **Sign in** at `/admin/`. In **Payments → API keys**, add the Stripe, PayPal and email details.
7. **Domain:** connect `tailtrail.co` to the app in hPanel and switch on SSL.

The setup page closes for good once it has run. Its answers are saved in `~/.tailtrail/config.json` on the server (outside the app folder, so a redeploy keeps them), and product photos in `~/.tailtrail/uploads`. An environment variable with the same meaning (see `.env.example`) always wins over the saved value.

### Payments

- **Stripe:** in Admin → Payments → API keys, add the secret key (`sk_test_…` to try it out, `sk_live_…` when you go live). In Stripe → Developers → Webhooks, add the endpoint `https://your-domain/api/webhooks/stripe` with the events `checkout.session.completed` and `checkout.session.async_payment_succeeded`, then paste its signing secret (`whsec_…`). Turn on Apple Pay and Google Pay under Stripe → Settings → Payment methods.
- **PayPal:** create an app at developer.paypal.com and paste its client ID and secret. Choose *Sandbox* while testing and *Live* after.
- **Interac e-Transfer:** in Admin → Payments, enter the email that receives e-Transfers. When the money arrives, open the order and set its status to **Paid**. That takes the stock and emails the customer.

### Emails

Create a mailbox such as `orders@tailtrail.co` in hPanel → Emails, then enter `smtp.hostinger.com`, port `465`, the mailbox address and its password in Admin → Payments → API keys, and press *Send a test email*. Customers then get an order confirmation, e-Transfer instructions, and a shipping email with the tracking link. You get an alert for each new order.

### Shipping

Rates and delivery times are set in Admin → Shipping. Buy labels in your Canada Post, Purolator or UPS business account, then paste the tracking number into the order. The customer is emailed and can follow the parcel on `/#track`.

## Notes

- Keep a copy of your product photos. They are saved in `~/.tailtrail/uploads` (or `UPLOAD_DIR`).
- Totals, tax, stock and discounts are always worked out on the server. The prices a browser sends are ignored.
- Only Stripe and PayPal handle card and account details. The store never sees or stores a card number.
