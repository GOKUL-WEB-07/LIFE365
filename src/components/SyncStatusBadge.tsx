import { Cloud, CloudOff, RefreshCw, AlertCircle } from 'lucide-react';

export type SyncStatus = 'synced' | 'syncing' | 'offline' | 'error';

interface SyncStatusBadgeProps {
  status: SyncStatus;
  compact?: boolean;
}

export function SyncStatusBadge({ status, compact = false }: SyncStatusBadgeProps) {
  const config: Record<SyncStatus, { label: string; className: string; icon: typeof Cloud }> = {
    synced: {
      label: 'Synced',
      className: 'bg-[#E6ECE3] text-[#244C3B] border-[#A7B7A0]/60',
      icon: Cloud,
    },
    syncing: {
      label: 'Syncing',
      className: 'bg-amber-50 text-amber-800 border-amber-200',
      icon: RefreshCw,
    },
    offline: {
      label: 'Offline',
      className: 'bg-[#F0EFEA] text-[#858980] border-[#EAEAE4]',
      icon: CloudOff,
    },
    error: {
      label: 'Error',
      className: 'bg-red-50 text-red-700 border-red-200',
      icon: AlertCircle,
    },
  };

  const { label, className, icon: Icon } = config[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${className}`}
      title={`Sync status: ${label}`}
    >
      <Icon className={`h-3 w-3 ${status === 'syncing' ? 'animate-spin' : ''}`} />
      {!compact && <span>{label}</span>}
    </span>
  );
}
