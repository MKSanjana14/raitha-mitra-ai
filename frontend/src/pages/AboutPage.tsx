import { useTranslation } from 'react-i18next';
// Core UI pages, routing, and API integration for Raitha Mitra AI
import { Link } from 'react-router-dom';
import { ArrowRight, Check, RefreshCw } from 'lucide-react';

const STACK = [
  { layer: 'Frontend', tech: 'React, TypeScript, Vite, Tailwind CSS, i18next, React Router' },
  { layer: 'Backend', tech: 'Python, FastAPI, SQLAlchemy, Pydantic' },
  { layer: 'Database', tech: 'SQLite (default) / PostgreSQL with Alembic migrations' },
  { layer: 'Testing', tech: 'Pytest (backend API & engine) and Vitest (frontend UI)' },
];

export function AboutPage() {
  const { t } = useTranslation();
  const objectives = t('about.objectives', { returnObjects: true }) as string[];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="rounded-2xl border border-[#E5EDE5] bg-white p-6 shadow-xs sm:p-10">
        <h1 className="page-heading font-bold text-[#172B1F]">{t('about.title')}</h1>
        <p className="mt-1 text-sm font-semibold text-[#166534] sm:text-base">
          {t('common.tagline')}
        </p>

        <section className="mt-6 space-y-4 text-base leading-relaxed text-[#647067]">
          <p>{t('about.intro1')}</p>
          <p>{t('about.intro2')}</p>
        </section>

        <section className="mt-10 rounded-2xl border border-[#22C55E]/40 bg-[#DCFCE7]/30 p-6 sm:p-7">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#166534] text-white">
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 className="text-lg font-bold text-[#172B1F] sm:text-xl">
              {t('about.rotationTitle')}
            </h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#172B1F]">{t('about.rotationBody')}</p>
        </section>

        <section className="mt-10">
          <h2 className="text-lg font-bold text-[#172B1F] sm:text-xl">
            {t('about.objectivesTitle')}
          </h2>
          <ul className="mt-4 space-y-3">
            {objectives.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 rounded-xl border border-[#E5EDE5] bg-[#F8FAF7] p-3.5 text-sm text-[#172B1F]"
              >
                <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#DCFCE7] text-[#166534]">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="text-lg font-bold text-[#172B1F] sm:text-xl">{t('about.stackTitle')}</h2>
          <div className="mt-4 overflow-hidden rounded-xl border border-[#E5EDE5]">
            <table className="w-full border-collapse text-left text-sm">
              <caption className="sr-only">{t('about.stackTitle')}</caption>
              <thead className="bg-[#F8FAF7] text-[#172B1F]">
                <tr className="border-b border-[#E5EDE5]">
                  <th scope="col" className="px-4 py-3 font-bold">
                    {t('about.layerHeader')}
                  </th>
                  <th scope="col" className="px-4 py-3 font-bold">
                    {t('about.techHeader')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EDE5] bg-white">
                {STACK.map((row) => (
                  <tr key={row.layer}>
                    <th scope="row" className="px-4 py-3 font-semibold text-[#166534]">
                      {row.layer}
                    </th>
                    <td className="px-4 py-3 text-[#647067]">{row.tech}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="mt-10">
          <Link
            to="/recommend"
            className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#166534] px-6 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#14532D] sm:text-base"
          >
            {t('dashboard.heroCta')}
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
