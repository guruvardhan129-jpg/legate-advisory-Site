export default function Brand({ home = false }: {home?: boolean}) {
  return (
    <a className="brand" href={home ? "#home" : "/"} aria-label="Legate Advisory home">
      <svg viewBox="0 0 48 34" aria-hidden="true" fill="currentColor">
        <path d="M0 34 15 0h6L6 34H0Zm9 0L24 0h6L17.6 28H44l-2.7 6H9Zm12.8-9L33 0h6l-8.6 19H48l-2.7 6Z"/>
      </svg>
      <span>Legate Advisory</span>
    </a>
  );
}
