import { Chip } from '@mui/material';
import { alpha } from '@mui/material/styles';
import type { SourceType, SyncStatus } from '@/types';
import { sourceColor, sourceLabel, syncColor, syncLabel } from '@/utils/format';

export function SourceChip({ source, size = 'small' }: { source: SourceType; size?: 'small' | 'medium' }) {
  const color = sourceColor(source);
  return (
    <Chip
      size={size}
      label={sourceLabel(source)}
      sx={{
        color,
        bgcolor: alpha(color, 0.12),
        border: `1px solid ${alpha(color, 0.3)}`,
      }}
    />
  );
}

export function SyncStatusChip({ status }: { status: SyncStatus }) {
  return <Chip size="small" color={syncColor(status)} variant="outlined" label={syncLabel(status)} />;
}
