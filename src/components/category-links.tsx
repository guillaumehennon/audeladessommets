import { Link } from "@tanstack/react-router";

export function CategoryLinks({
  categories,
  selected,
}: {
  categories: string[];
  selected?: string;
}) {
  if (!categories.length) return null;
  return (
    <nav aria-label="Catégories" className="carnets-filters">
      {categories.map((category) => (
        <Link
          key={category}
          to="/category/$category"
          params={{ category }}
          aria-current={selected === category ? "page" : undefined}
          className={`carnets-filter${selected === category ? " is-active" : ""}`}
        >
          {category}
        </Link>
      ))}
    </nav>
  );
}
