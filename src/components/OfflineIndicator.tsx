import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-50 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#120e1b]/90 px-3 py-1.5 text-[11px] font-medium text-white/85 backdrop-blur-md shadow-lg"
    >
      <WifiOff className="h-3.5 w-3.5 text-[#f27eb0]" />
      <span>Offline mode</span>
    </div>
  );
}
