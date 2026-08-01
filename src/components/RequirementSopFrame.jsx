import { TopBar, SideNav, ContentHeader } from './Shell';

const COPY = {
  inquiries: {
    noun: 'Inquiries',
    sub: 'Requirement capture, SOP selection and organisation readiness',
  },
  companies: {
    noun: 'Companies',
    sub: 'Created organisations, policy standards and HRMS access',
  },
};

export default function RequirementSopFrame({ view }) {
  const current = COPY[view] ? view : 'inquiries';
  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <TopBar />
      <div className="sw-shell">
        <SideNav />
        <main className="sw-content">
          <ContentHeader noun={COPY[current].noun} sub={COPY[current].sub} />
          <iframe
            key={current}
            src={`/requirement-sop/index.html?embedded=1&view=${current}`}
            title={`Requirement Gathering — ${COPY[current].noun}`}
            className="flex-1 min-h-0 w-full border-0 bg-white"
          />
        </main>
      </div>
    </div>
  );
}
