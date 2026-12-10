/**
 * Figures for the Custom Fuel widget, derived from the Fuel Calculator's own
 * calculation (usage averages, laps remaining) plus the refuel amount set in
 * the sim's pit service. Pure, so it can be tested without React.
 */

export type CustomFuelRowKey = 'average' | 'qualify' | 'last';

export interface CustomFuelRow {
  key: CustomFuelRowKey;
  label: string;
  /** Fuel used per lap, or null when there is no reading for this row. */
  usage: number | null;
  /** Laps the current fuel lasts at this usage. */
  lapsRemain: number | null;
  /** Fuel still needed to reach the finish at this usage (never negative). */
  refuel: number | null;
  /**
   * Fuel left at the finish if the refuel set in the pit service is added,
   * floored at zero. Null when there is no race distance to measure against.
   */
  fuelAtEnd: number | null;
}

/**
 * hidden: no stop needed (or nothing to judge it by).
 * closed: pitting now would not get you to the finish on one more tank.
 * open:   pitting now gets you to the finish.
 * now:    the fuel will not last another full lap after this one: box now.
 */
export type CustomFuelPitState = 'hidden' | 'closed' | 'open' | 'now';

export interface CustomFuelInput {
  /** Fuel in the tank, frozen at the start of the lap (liters). */
  fuelLevel: number;
  /** Laps left in the race, frozen at the start of the lap. */
  lapsRemaining: number;
  average: number;
  qualify: number | null;
  last: number;
  /** Tank capacity in liters; 0 or less when unknown. */
  tankCapacity: number;
  /** Refuel amount set in the pit service (liters). */
  pitSvFuel: number;
  /** Whether fuel fill is selected in the pit service. */
  pitSvFuelFill: boolean;
  /** Pit stops still needed at the current pace, when known. */
  stopsRemaining?: number;
}

export interface CustomFuelModel {
  rows: CustomFuelRow[];
  pitState: CustomFuelPitState;
}

/**
 * Fuel the pit service would actually add if you stopped now: nothing when
 * fuel fill is off, and never more than the empty space in the tank.
 */
export const fuelAddedAtStop = (
  input: Pick<
    CustomFuelInput,
    'fuelLevel' | 'tankCapacity' | 'pitSvFuel' | 'pitSvFuelFill'
  >
): number => {
  if (!input.pitSvFuelFill) return 0;
  const requested = Math.max(0, input.pitSvFuel);
  if (input.tankCapacity <= 0) return requested;
  const space = Math.max(0, input.tankCapacity - input.fuelLevel);
  return Math.min(requested, space);
};

const buildRow = (
  key: CustomFuelRowKey,
  label: string,
  usage: number | null,
  input: CustomFuelInput,
  added: number
): CustomFuelRow => {
  if (usage === null || !(usage > 0)) {
    return {
      key,
      label,
      usage: null,
      lapsRemain: null,
      refuel: null,
      fuelAtEnd: null,
    };
  }
  const lapsRemain = input.fuelLevel / usage;
  if (!(input.lapsRemaining > 0)) {
    return { key, label, usage, lapsRemain, refuel: null, fuelAtEnd: null };
  }
  const needed = input.lapsRemaining * usage;
  return {
    key,
    label,
    usage,
    lapsRemain,
    refuel: Math.max(0, needed - input.fuelLevel),
    fuelAtEnd: Math.max(0, input.fuelLevel + added - needed),
  };
};

export const pitStateFor = (input: CustomFuelInput): CustomFuelPitState => {
  const { fuelLevel, lapsRemaining, average, tankCapacity } = input;
  if (!(average > 0) || !(lapsRemaining > 0)) return 'hidden';
  // Enough fuel to finish: no stop to plan.
  if (fuelLevel >= lapsRemaining * average) return 'hidden';
  // This lap plus less than one more: the end of this lap is the last chance.
  if (fuelLevel / average < 2) return 'now';
  // With more than one stop left, any stop now is a useful one.
  if ((input.stopsRemaining ?? 1) > 1) return 'open';
  if (!(tankCapacity > 0)) return 'open';
  // Pitting at the end of this lap: a full tank has to cover the rest.
  const fuelAfterThisLap = (lapsRemaining - 1) * average;
  return fuelAfterThisLap <= tankCapacity ? 'open' : 'closed';
};

export const buildCustomFuelModel = (
  input: CustomFuelInput
): CustomFuelModel => {
  const added = fuelAddedAtStop(input);
  return {
    rows: [
      buildRow('average', 'Average', input.average, input, added),
      buildRow('qualify', 'Qualify', input.qualify, input, added),
      buildRow('last', 'Last', input.last, input, added),
    ],
    pitState: pitStateFor(input),
  };
};
