import { memo } from 'react';
import {
  RatingBadge,
  type RatingBadgeProps,
} from '../../../../shared/DriverRatingBadge/RatingBadge';
import { RatingChange } from '../../RatingChange/RatingChange';

const PILL_FORMAT: RatingBadgeProps['badgeFormat'] = 'license-color-rating-bw';

interface BadgeCellProps extends Omit<RatingBadgeProps, 'iratingChange'> {
  /**
   * iRating gain to show alongside the badge — inside the pill for the
   * default format, next to it for the others. Undefined hides it.
   */
  iratingChange?: number;
  showIratingChange?: boolean;
  compactMode?: string;
}

export const BadgeCell = memo(
  ({
    compactMode,
    iratingChange,
    showIratingChange = false,
    ...badge
  }: BadgeCellProps) => {
    const pxClass =
      compactMode === 'ultra'
        ? ''
        : compactMode === 'compact'
          ? 'px-1'
          : 'px-2';
    const isPill = (badge.badgeFormat ?? PILL_FORMAT) === PILL_FORMAT;
    return (
      <td
        data-column="badge"
        className={`w-auto whitespace-nowrap text-center ${pxClass}`}
      >
        <div className="flex items-center justify-center">
          <RatingBadge
            {...badge}
            iratingChange={
              showIratingChange && isPill ? (iratingChange ?? 0) : undefined
            }
          />
          {showIratingChange && !isPill && (
            <RatingChange value={iratingChange} showZero />
          )}
        </div>
      </td>
    );
  }
);

BadgeCell.displayName = 'BadgeCell';
