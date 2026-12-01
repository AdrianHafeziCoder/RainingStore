import { Link } from "../lib/router";
import { Icon } from "../components/Icons";

export default function NotFound({ title = "Page not found" }) {
  return (
    <div className="container notfound">
      <Icon name="rain" size={64} />
      <h1>{title}</h1>
      <p className="muted">Looks like this page got washed away.</p>
      <div className="row-gap">
        <Link to="/" className="btn">Back home</Link>
        <Link to="/shop" className="btn btn--ghost">Browse the shop</Link>
      </div>
    </div>
  );
}
