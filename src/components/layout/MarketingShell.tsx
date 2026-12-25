import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';

export default function MarketingShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col bg-obsidian text-white">
      <div className="rx-grain" aria-hidden="true" />
      <SiteHeader />
      <main id="main-content" className="relative flex-1">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
