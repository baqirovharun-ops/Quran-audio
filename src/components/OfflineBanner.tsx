import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineBanner() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="border-b border-[#E5C158]/20 bg-[#1B1811] px-4 py-2 text-center text-xs font-medium text-[#E5C158]"
    >
      <span className="inline-flex items-center gap-2">
        <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Oflayn rejim — yalnız yaddaşdakı surələr oxudulur</span>
      </span>
    </div>
  );
}
