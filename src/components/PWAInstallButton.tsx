import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[#F5F5F0] px-4 py-1.5 text-xs font-semibold text-[#09090B] transition hover:bg-[#E5C158] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5C158] whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Quraşdır</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-white/15 bg-[#18181C] px-3.5 py-1.5 text-xs font-medium text-[#F5F5F0] transition hover:border-white/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5C158] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="h-3.5 w-3.5 text-[#E5C158]" aria-hidden="true" />
          <span>Ana ekrana əlavə et</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#141417] p-6 text-[#F5F5F0] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-4">
                <h2 id="ios-install-title" className="text-base font-semibold">
                  iPhone / iPad üçün quraşdırma
                </h2>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#9A9890] transition hover:bg-white/10 hover:text-[#F5F5F0] cursor-pointer"
                  aria-label="Bağla"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <ol className="mt-4 space-y-3 text-sm leading-relaxed text-[#D0CEC6]">
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 tabular-nums text-xs font-semibold text-[#E5C158]">1.</span>
                  <span>
                    Safari brauzerinin alt panelindəki{' '}
                    <strong className="inline-flex items-center gap-1 text-[#F5F5F0]">
                      <Share className="inline h-3.5 w-3.5" aria-hidden="true" /> Paylaş
                    </strong>{' '}
                    düyməsinə toxunun.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 tabular-nums text-xs font-semibold text-[#E5C158]">2.</span>
                  <span>
                    Siyahıda <strong className="text-[#F5F5F0]">Ana Ekrana Əlavə Et</strong> seçimini basın.
                  </span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 w-full rounded-xl bg-[#F5F5F0] py-2.5 text-sm font-semibold text-[#09090B] transition hover:bg-[#E5C158] cursor-pointer"
              >
                Başa düşdüm
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
