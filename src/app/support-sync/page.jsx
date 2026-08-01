import { TopBar, SideNav } from '@/components/Shell';

const SUPPORT_SCREENS = new Set([
  'client/dashboard',
  'client/tickets',
  'client/meetings',
  'client/implementation',
  'client/kb',
  'client/downloads',
  'client/notifications',
  'client/profile',
]);

/**
 * Hosts the complete SupportSync 360 prototype inside the shared product shell.
 * Its own hash router owns all client, support, admin and guided-demo screens.
 */
export default async function SupportSyncPage({ searchParams }) {
  const params = await searchParams;
  const requestedScreen = Array.isArray(params?.screen) ? params.screen[0] : params?.screen;
  const screen = SUPPORT_SCREENS.has(requestedScreen) ? requestedScreen : 'client/dashboard';

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <TopBar />
      <div className="sw-shell">
        <SideNav step={0} hasFile={false} />
        <main className="sw-content">
          <iframe
            src={`/support-sync/index.html?embedded=1#/${screen}`}
            title="SupportSync 360"
            allow="clipboard-read; clipboard-write; fullscreen"
            allowFullScreen
            className="flex-1 min-h-0 w-full border-0 bg-white"
          />
        </main>
      </div>
    </div>
  );
}
