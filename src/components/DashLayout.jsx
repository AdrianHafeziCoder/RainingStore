import { Link } from "../lib/router";
import { Icon } from "./Icons";

export default function DashLayout({ title, subtitle, base, tabs, tab, children }) {
  return (
    <div className="container dash">
      <aside className="dash__side">
        <div className="dash__title">
          <h2>{title}</h2>
          {subtitle && <small>{subtitle}</small>}
        </div>
        <nav className="dash__nav" aria-label={title}>
          {tabs.map(([key, label, icon]) => (
            <Link key={key} to={key === tabs[0][0] ? base : `${base}/${key}`} className={`dash__link${tab === key ? " on" : ""}`}>
              <Icon name={icon} size={18} /> <span>{label}</span>
            </Link>
          ))}
        </nav>
      </aside>
      <section className="dash__main">{children}</section>
    </div>
  );
}

export function Stat({ icon, label, value, hint }) {
  return (
    <div className="stat panel">
      <span className="stat__icon"><Icon name={icon} size={20} /></span>
      <div><small>{label}</small><strong>{value}</strong>{hint && <em>{hint}</em>}</div>
    </div>
  );
}
