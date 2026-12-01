import { useId } from "react";

export function Field({ label, error, hint, textarea, children, className = "", ...rest }) {
  const id = useId();
  return (
    <div className={`fld${error ? " fld--err" : ""} ${className}`}>
      <label htmlFor={id}>{label}</label>
      {children ||
        (textarea ? (
          <textarea id={id} className="input" aria-invalid={!!error} {...rest} />
        ) : (
          <input id={id} className="input" aria-invalid={!!error} {...rest} />
        ))}
      {error ? <small className="fld__err" role="alert">{error}</small> : hint ? <small className="fld__hint">{hint}</small> : null}
    </div>
  );
}

export function Modal({ title, onClose, children, wide }) {
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
      <div className="modal__bg" onClick={onClose} />
      <div className={`modal__box${wide ? " modal__box--wide" : ""}`}>
        <header>
          <h3>{title}</h3>
          <button className="icon-btn" onClick={onClose} aria-label="Close">&times;</button>
        </header>
        <div className="modal__body">{children}</div>
      </div>
    </div>
  );
}

export const RX = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  person: /^[\p{L}\s.'-]{2,40}$/u,
  fullName: /^[\p{L}\s]{3,30}$/u,
  phone: /^[+\d][\d\s-]{6,17}$/,
  zip: /^[A-Za-z0-9\s-]{3,10}$/,
  password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[^\s]{8,}$/,
  expiry: /^(0[1-9]|1[0-2])\/\d{2}$/,
  cvc: /^\d{3,4}$/,
};

export const luhn = (num) => {
  const d = num.replace(/\s/g, "");
  if (!/^\d{13,19}$/.test(d)) return false;
  let sum = 0;
  for (let i = 0; i < d.length; i++) {
    let n = Number(d[d.length - 1 - i]);
    if (i % 2) { n *= 2; if (n > 9) n -= 9; }
    sum += n;
  }
  return sum % 10 === 0;
};

export const cardBrand = (num) => {
  const d = num.replace(/\s/g, "");
  if (/^4/.test(d)) return "Visa";
  if (/^(5[1-5]|2[2-7])/.test(d)) return "Mastercard";
  if (/^3[47]/.test(d)) return "Amex";
  return "Card";
};

export const expiryOk = (v) => {
  if (!RX.expiry.test(v)) return false;
  const [m, y] = v.split("/").map(Number);
  const end = new Date(2000 + y, m, 1);
  return end > new Date();
};
