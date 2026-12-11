import { useState } from 'react';

const GOOGLE_PLAY_URL =
  'https://play.google.com/store/apps/details?id=com.appg.bankdiary.expert';
const APPLE_STORE_URL =
  'https://apps.apple.com/kr/app/%EB%B1%85%ED%81%AC%EB%8B%A4%EC%9D%B4%EC%96%B4%EB%A6%AC-%EB%B3%B4%ED%97%98-%EC%A0%84%EB%AC%B8%EA%B0%80%EC%9A%A9/id1543640453';

export function AppDownloadBanner() {
  const [logoError, setLogoError] = useState(false);

  return (
    <section
      aria-label="뱅크다이어리 전문가앱 다운로드"
      className="rounded-xl border border-[var(--rule)] bg-[var(--sheet)] p-4 sm:px-5 sm:py-4"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {!logoError ? (
            <span className="inline-flex items-center rounded-md dark:bg-white dark:px-2 dark:py-0.5">
              <img
                src="/assets/aistudio/___18_4x-100_02d3bfcf.jpg"
                alt="뱅크다이어리"
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="h-5 w-auto object-contain"
              />
            </span>
          ) : (
            <span className="text-base font-bold tracking-tight text-[var(--ink)]">
              뱅크다이어리
            </span>
          )}
          <span className="text-base font-bold tracking-tight text-[var(--ink)] whitespace-nowrap">
            전문가앱
          </span>
        </div>

        <span className="text-xs font-semibold text-[var(--accent)] whitespace-nowrap">
          앱 다운로드
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2.5">
        <a
          href={GOOGLE_PLAY_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-[var(--rule)] bg-[var(--sheet-subtle)] px-3 py-2 text-sm font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--paper)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] whitespace-nowrap"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4 shrink-0"
            aria-hidden="true"
          >
            <path
              fill="#4285F4"
              d="M3.6 2.3c-.3.3-.5.8-.5 1.4v16.6c0 .6.2 1.1.5 1.4l.1.1 9.3-9.3v-.2L3.7 2.2l-.1.1z"
            />
            <path
              fill="#34A853"
              d="M16.1 15.6l-3.1-3.1v-.2l3.1-3.1.1.1 3.7 2.1c1.1.6 1.1 1.6 0 2.2l-3.7 2.1-.1-.1z"
            />
            <path
              fill="#FBBC05"
              d="M16.2 15.5L13 12.3 3.6 21.7c.4.4 1 .4 1.7 0l10.9-6.2z"
            />
            <path
              fill="#EA4335"
              d="M16.2 8.5L5.3 2.3c-.7-.4-1.3-.3-1.7 0L13 11.7l3.2-3.2z"
            />
          </svg>
          <span>구글플레이</span>
        </a>

        <a
          href={APPLE_STORE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-[var(--rule)] bg-[var(--sheet-subtle)] px-3 py-2 text-sm font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--paper)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] whitespace-nowrap"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4 shrink-0"
            aria-hidden="true"
          >
            <rect width="24" height="24" rx="5.5" fill="#0D84FF" />
            <path
              fill="#FFFFFF"
              d="M12.7 5.7l4.8 8.3h1.6c.5 0 .9.4.9.9s-.4.9-.9.9h-1.1l1.1 1.9c.3.4.1 1-.3 1.2-.4.3-1 .1-1.2-.3l-1.6-2.8H8.1L6.5 18.6c-.2.4-.8.6-1.2.3-.4-.2-.6-.8-.3-1.2l1.1-1.9H4.9c-.5 0-.9-.4-.9-.9s.4-.9.9-.9h1.6l4.8-8.3-.7-1.2c-.2-.4-.1-1 .3-1.2.4-.2 1-.1 1.2.3l.7 1.2.7-1.2c.2-.4.8-.6 1.2-.3.4.2.6.8.3 1.2l-.3.9zm-.7 2.8L9.2 13.4h5.6L12 8.5z"
            />
          </svg>
          <span>애플스토어</span>
        </a>
      </div>
    </section>
  );
}
