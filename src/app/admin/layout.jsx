// app/admin/page.jsx is a client component, so it can't export `metadata`
// itself (Next only reads that from server components) — this layout is the
// noindex mechanism for the internal enquiry panel.
export const metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({ children }) {
  // .admin-root (globals.css) isolates the admin from this app's global body/list styles.
  return <div className="admin-root">{children}</div>;
}
