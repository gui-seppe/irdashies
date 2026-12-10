import { memo } from 'react';
import type { LmuFinishState } from '@irdashies/types';
import { DriverStatusBadges } from './DriverStatusBadges';

interface StatusBadgesCellProps {
  repair?: boolean;
  penalty?: boolean;
  slowdown?: boolean;
  finishState?: LmuFinishState;
  isMinimal?: boolean;
  compactMode?: string;
}

/**
 * Repair / penalty / slowdown flags as their own column, so they can be
 * placed anywhere in the row instead of only after the driver name.
 */
export const StatusBadgesCell = memo(
  ({
    repair,
    penalty,
    slowdown,
    finishState,
    isMinimal,
    compactMode,
  }: StatusBadgesCellProps) => (
    <td
      data-column="statusBadges"
      // Room for one flag, so the columns don't shift when one appears.
      className={`min-w-[1.75em] whitespace-nowrap align-middle ${compactMode === 'ultra' ? '' : 'px-1'}`}
    >
      <DriverStatusBadges
        repair={repair}
        penalty={penalty}
        slowdown={slowdown}
        finishState={finishState}
        isMinimal={isMinimal}
        className="justify-center"
      />
    </td>
  )
);

StatusBadgesCell.displayName = 'StatusBadgesCell';
