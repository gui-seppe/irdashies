import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CustomFuel } from './CustomFuel';

const state = vi.hoisted(() => ({
  fuelData: {} as Record<string, unknown>,
  projection: {} as Record<string, unknown>,
}));

vi.mock('@irdashies/context', () => ({
  useDashboard: () => ({ currentDashboard: { widgets: [] } }),
  useFuelProjectionSnapshot: () => state.projection,
  useSessionVisibility: () => true,
}));

vi.mock('../FuelCalculator/useFuelCalculation', () => ({
  useFuelCalculation: () => state.fuelData,
}));

vi.mock('../FuelCalculator/useFuelCalculatorSettings', () => ({
  useFuelCalculatorSettings: () => ({ safetyMargin: 0, fuelUnits: 'L' }),
}));

const lapStart = {
  fuelLevel: 48.56,
  lapsRemaining: (48.56 + 18.44) / 4.75,
  avgLaps: 4.75,
  lastLapUsage: 4.78,
  maxQualify: 4.81,
  fuelTankCapacity: 0,
  stopsRemaining: 1,
  currentLap: 5,
  lastFinishedLap: 4,
};

const liveProjection = {
  isOnTrack: true,
  fuelLevel: 48.56,
  pitSvFuel: 30.5,
  pitSvFuelFill: true,
  classLeaderRaceLaps: 26.114,
  overallLeaderRaceLaps: 29.836,
};

describe('CustomFuel', () => {
  beforeEach(() => {
    state.fuelData = lapStart;
    state.projection = liveProjection;
  });

  it('shows class leader and overall leader race laps with two decimals', () => {
    render(<CustomFuel />);
    expect(screen.getByText('26.11')).toBeTruthy();
    expect(screen.getByText('29.84')).toBeTruthy();
  });

  it('moves only fuel at end when the pit refuel changes mid-lap', () => {
    const { rerender } = render(<CustomFuel />);
    expect(screen.getByText('12.06')).toBeTruthy();

    state.fuelData = { ...lapStart, fuelLevel: 45, avgLaps: 5.1 };
    state.projection = { ...liveProjection, fuelLevel: 45, pitSvFuel: 31.5 };
    rerender(<CustomFuel />);

    expect(screen.getByText('13.06')).toBeTruthy();
    expect(screen.getByText('4.75')).toBeTruthy();
    expect(screen.getByText('10.22')).toBeTruthy();
    expect(screen.getByText('18.44')).toBeTruthy();
  });
});
