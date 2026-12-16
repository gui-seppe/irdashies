import { memo, useEffect, useMemo, useState } from 'react';
import {
  useDashboard,
  useFuelProjectionSnapshot,
  useSessionVisibility,
} from '@irdashies/context';
import type { CustomFuelConfig } from '@irdashies/types';
import { fuelDisplayValue } from '@irdashies/domain/units/fuel';
import { useFuelCalculation } from '../FuelCalculator/useFuelCalculation';
import { useFuelCalculatorSettings } from '../FuelCalculator/useFuelCalculatorSettings';
import type { FuelCalculation } from '../FuelCalculator/types';
import {
  buildCustomFuelModel,
  type CustomFuelPitState,
  type CustomFuelRowKey,
} from './customFuelModel';

type CustomFuelProps = Partial<CustomFuelConfig>;

const ROW_COLORS: Record<CustomFuelRowKey, string> = {
  average: 'text-sky-300',
  qualify: 'text-fuchsia-300',
  last: 'text-amber-200',
};

const PIT_STYLES: Record<Exclude<CustomFuelPitState, 'hidden'>, string> = {
  closed: 'border-slate-500 text-slate-400',
  open: 'border-amber-300 text-emerald-400',
  now: 'border-red-500 bg-red-600/80 text-white animate-pulse',
};

/** Stable per-lap figures, like the Fuel Calculator's table. */
const useLapFrozen = (fuelData: FuelCalculation | null) => {
  const [frozen, setFrozen] = useState(fuelData);
  useEffect(() => {
    if (!fuelData) return;
    setFrozen((prev) =>
      !prev ||
      prev.currentLap !== fuelData.currentLap ||
      prev.lastFinishedLap !== fuelData.lastFinishedLap
        ? fuelData
        : prev
    );
  }, [fuelData]);
  return frozen;
};

/**
 * CAPS-style fuel table: per-lap usage on average, in qualifying and on the
 * last lap, with laps the tank lasts, fuel to add, and fuel left at the finish
 * with the refuel currently set in the pit service.
 */
export const CustomFuel = ({
  background,
  showOnlyWhenOnTrack = true,
  sessionVisibility,
}: CustomFuelProps) => {
  const settings = useFuelCalculatorSettings({});
  const { currentDashboard } = useDashboard();
  // The Fuel Calculator saves lap history and the qualifying max itself; only
  // take that over when it is not running, so nothing is written twice.
  const fuelWidgetRunning =
    currentDashboard?.widgets.some(
      (widget) => (widget.type || widget.id) === 'fuel' && widget.enabled
    ) ?? false;
  const fuelData = useFuelCalculation(
    settings.safetyMargin,
    settings,
    fuelWidgetRunning
  );
  const frozen = useLapFrozen(fuelData);
  const projection = useFuelProjectionSnapshot();
  const isSessionVisible = useSessionVisibility(sessionVisibility);

  const pitSvFuel = projection?.pitSvFuel ?? 0;
  const pitSvFuelFill = projection?.pitSvFuelFill ?? false;

  const model = useMemo(() => {
    if (!frozen) return null;
    return buildCustomFuelModel({
      fuelLevel: frozen.fuelLevel,
      lapsRemaining: frozen.lapsRemaining,
      average: frozen.avgLaps || frozen.lastLapUsage,
      qualify: frozen.maxQualify,
      last: frozen.lastLapUsage,
      tankCapacity: frozen.fuelTankCapacity ?? 0,
      pitSvFuel,
      pitSvFuelFill,
      stopsRemaining: frozen.stopsRemaining,
    });
  }, [frozen, pitSvFuel, pitSvFuelFill]);

  if (!isSessionVisible) return null;
  if (showOnlyWhenOnTrack && !(projection?.isOnTrack ?? false)) return null;

  return (
    <CustomFuelView
      fuelLevel={projection?.fuelLevel ?? fuelData?.fuelLevel ?? 0}
      classLeaderLaps={projection?.classLeaderRaceLaps ?? 0}
      overallLeaderLaps={projection?.overallLeaderRaceLaps ?? 0}
      model={model}
      units={settings.fuelUnits ?? 'L'}
      backgroundOpacity={background?.opacity ?? 80}
    />
  );
};

interface CustomFuelViewProps {
  fuelLevel: number;
  classLeaderLaps: number;
  overallLeaderLaps: number;
  model: ReturnType<typeof buildCustomFuelModel> | null;
  units: 'L' | 'gal';
  backgroundOpacity: number;
}

export const CustomFuelView = memo(
  ({
    fuelLevel,
    classLeaderLaps,
    overallLeaderLaps,
    model,
    units,
    backgroundOpacity,
  }: CustomFuelViewProps) => {
    const fuel = (liters: number | null) =>
      liters === null ? '--' : fuelDisplayValue(liters, units).toFixed(2);
    const laps = (value: number | null) =>
      value === null ? '--' : value.toFixed(2);
    const raceLaps = (value: number) => (value > 0 ? value.toFixed(2) : '--');
    const pitState = model?.pitState ?? 'hidden';

    return (
      <div
        className="w-full h-full rounded-md bg-slate-800/(--bg-opacity) p-2 text-white tabular-nums"
        style={{ ['--bg-opacity' as string]: `${backgroundOpacity}%` }}
      >
        <div className="grid grid-cols-[repeat(4,minmax(0,1fr))] gap-x-3 gap-y-1">
          <Cell label="Fuel Level" value={fuel(fuelLevel)} color="text-white" />
          <Cell
            label="Laps in Race"
            value={raceLaps(classLeaderLaps)}
            color="text-white"
          />
          <Cell
            label="For Leader"
            value={raceLaps(overallLeaderLaps)}
            color="text-white"
          />
          <div className="flex items-center">
            {pitState !== 'hidden' && (
              <span
                className={`rounded border-2 px-1.5 text-sm font-bold leading-tight ${PIT_STYLES[pitState]}`}
              >
                PIT
              </span>
            )}
          </div>

          {model?.rows.map((row, index) => (
            <div key={row.key} className="contents">
              <Cell
                label={row.label}
                value={laps(row.usage)}
                color={ROW_COLORS[row.key]}
              />
              <Cell
                label={index === 0 ? 'Laps Remain' : undefined}
                value={laps(row.lapsRemain)}
                color={ROW_COLORS[row.key]}
              />
              <Cell
                label={index === 0 ? 'Refuel' : undefined}
                value={fuel(row.refuel)}
                color={ROW_COLORS[row.key]}
              />
              <Cell
                label={index === 0 ? 'Fuel at End' : undefined}
                value={fuel(row.fuelAtEnd)}
                color={ROW_COLORS[row.key]}
              />
            </div>
          ))}
        </div>
      </div>
    );
  }
);
CustomFuelView.displayName = 'CustomFuelView';

const Cell = ({
  label,
  value,
  color,
}: {
  label?: string;
  value: string;
  color: string;
}) => (
  <div className={`flex min-w-0 flex-col justify-end ${color}`}>
    <span className="truncate whitespace-nowrap text-xs leading-tight opacity-80">
      {label ?? ' '}
    </span>
    <span className="truncate whitespace-nowrap text-xl font-bold leading-tight">
      {value}
    </span>
  </div>
);
