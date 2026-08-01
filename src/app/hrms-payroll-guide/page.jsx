import { TopBar, SideNav, ContentHeader } from '@/components/Shell';

/**
 * Host route for the supplied static guide.
 *
 * The guide is intentionally loaded in an iframe: its original HTML, CSS and
 * JavaScript remain untouched and isolated from the HRMS application shell.
 */
export default function HrmsPayrollGuidePage() {
  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <TopBar />
      <div className="sw-shell">
        <SideNav />
        <main className="sw-content">
          <ContentHeader
            noun="HRMS Payroll Guide"
            sub="Interactive product walkthrough and payroll reference"
          />
          <iframe
            src="/hrms-payroll-guide/index.html"
            title="HRMS Payroll Guide"
            allow="fullscreen"
            allowFullScreen
            className="flex-1 min-h-0 w-full border-0 bg-white"
          />
        </main>
      </div>
    </div>
  );
}
