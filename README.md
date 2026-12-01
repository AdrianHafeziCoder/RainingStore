# Raining Store

A fully responsive online store template built with React, Vite and GSAP. It reuses the rainy night look of the original login template (glass card, GSAP wave switch, regex validation, live rain) and adds a complete shop with an admin panel and a user dashboard. There is no backend: everything is stored in the browser.

## Features

**Storefront**
- Home page with hero, categories, featured picks, deals, new arrivals and recently viewed
- Shop with search, category, price, rating, stock and sale filters, sorting and pagination (filters live in the URL)
- Product page with color and size options, stock status, reviews, related products
- Cart drawer and cart page, coupon codes, free-shipping progress bar
- Checkout with address book, delivery methods, card validation (Luhn) and guest checkout
- Wishlist, toasts, cookie notice, 404 page

**Login / sign up** (adapted from `login_form.zip`)
- Wavy GSAP switch between Log in and Sign up, regex validation, corner tilt on desktop
- Session cookie with "keep me signed in"

**User dashboard** (`#/account`)
- Overview, orders (details and cancel), wishlist, addresses (add, edit, default), profile and password change

**Admin panel** (`#/admin`)
- Overview with revenue chart, top sellers and low stock
- Products: add, edit, delete, feature, live preview
- Orders: search, filter, change status (stock is restored on cancel)
- Customers: change role, block, delete
- Coupons: create, edit, disable, delete
- Settings: export data as JSON, reset demo data

## Demo accounts

| Role     | Email                    | Password   |
| -------- | ------------------------ | ---------- |
| Admin    | admin@rainingstore.com   | Admin1234  |
| Customer | user@rainingstore.com    | User1234   |

Coupons: `RAIN10`, `STORM20` (over $120), `FREESHIP`, `WELCOME5` (over $25). Test card: `4242 4242 4242 4242`, any future date, any CVC.

## Getting started

```powershell
npm install
npm run dev
```

Production build: `npm run build` then `npm run preview`.

## Where data is stored

| What                                   | Where        |
| -------------------------------------- | ------------ |
| Products, users, orders, coupons, reviews | localStorage (`rs_db_v1`) |
| Cart, wishlist, applied coupon         | localStorage |
| Login session, recently viewed, cookie notice | cookies |

Products start from the `PRODUCTS` array in `src/data/products.js`. It is copied to localStorage on the first visit, so admin changes persist. To reload the array after editing it, use Admin > Settings > Reset demo data (or clear `rs_db_v1`).

## Project structure

```
src/
  data/products.js        Product array, categories, colors, default coupons
  lib/
    StoreContext.jsx      All state and actions (auth, cart, orders, admin)
    db.js                 Seed data, totals and shipping rules
    storage.js            localStorage and cookie helpers, SHA-256 hashing
    router.jsx            Tiny hash router (works on GitHub Pages)
  components/             Layout, ProductCard, ProductArt (SVG art), Rain, forms
  pages/                  Home, Shop, Product, Cart, Checkout, Order, Auth, Account, Admin
  styles/                 base, layout, shop, dash, auth
```

## Customization

| What | Where |
| ---- | ----- |
| Colors and fonts | CSS variables at the top of `src/styles/base.css` |
| Products | `src/data/products.js` |
| Shipping, tax, free-shipping threshold | `src/lib/db.js` |
| Rain amount | `density` prop of `<Rain />` |

## Notes

- This is a demo: passwords are salted and hashed in the browser, but with no server nothing here is truly secure. Connect a real API before production (see `StoreContext.jsx`).
- Product images are SVG illustrations (`ProductArt.jsx`), so no image files are needed.
- The router uses URL hashes (`#/shop`), so the site works on static hosting without extra setup.
