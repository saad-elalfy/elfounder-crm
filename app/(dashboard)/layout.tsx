import { Nav } from "@/components/nav";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50">
      <Nav />
      <main className="ml-56 min-h-screen">
        <div className="p-8">{children}</div>
      </main>
    </div>
  );
}
