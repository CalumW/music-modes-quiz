// Shared style constants -- kept as plain class-string exports rather than a wrapper
// component since call sites mix <button> and next/link's <Link>, which a single
// component would need to handle polymorphically for no real benefit over one string.

export const primaryButtonClassName =
  'rounded bg-blue-600 px-6 py-2 text-white hover:bg-blue-700';
