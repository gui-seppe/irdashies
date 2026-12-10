import { describe, expect, it } from 'vitest';
import {
  buildCustomFuelModel,
  fuelAddedAtStop,
  pitStateFor,
  type CustomFuelInput,
} from './customFuelModel';

// The CAPS screenshot this widget copies: 48.56 L, 30.50 L set to refuel.
const base: CustomFuelInput = {
  fuelLevel: 48.56,
  lapsRemaining: (48.56 + 18.44) / 4.75,
  average: 4.75,
  qualify: 4.81,
  last: 4.78,
  tankCapacity: 0,
  pitSvFuel: 30.5,
  pitSvFuelFill: true,
};

describe('buildCustomFuelModel', () => {
  it('reproduces the CAPS row figures', () => {
    const [average] = buildCustomFuelModel(base).rows;
    expect(average.lapsRemain).toBeCloseTo(10.22, 2);
    expect(average.refuel).toBeCloseTo(18.44, 2);
    expect(average.fuelAtEnd).toBeCloseTo(12.06, 2);
  });

  it('moves fuel at end with the refuel amount set in the pit service', () => {
    const [average] = buildCustomFuelModel({ ...base, pitSvFuel: 28.5 }).rows;
    expect(average.fuelAtEnd).toBeCloseTo(10.06, 2);
  });

  it('floors fuel at end at zero when the refuel set is too low', () => {
    const [average] = buildCustomFuelModel({ ...base, pitSvFuel: 5 }).rows;
    expect(average.fuelAtEnd).toBe(0);
  });

  it('adds nothing when fuel fill is not selected', () => {
    const [average] = buildCustomFuelModel({
      ...base,
      pitSvFuelFill: false,
    }).rows;
    expect(average.fuelAtEnd).toBe(0);
  });

  it('shows no figures for a row without a reading', () => {
    const [, qualify] = buildCustomFuelModel({ ...base, qualify: null }).rows;
    expect(qualify).toMatchObject({
      usage: null,
      lapsRemain: null,
      refuel: null,
      fuelAtEnd: null,
    });
  });
});

describe('fuelAddedAtStop', () => {
  it('caps the refuel at the space left in the tank', () => {
    expect(
      fuelAddedAtStop({
        fuelLevel: 40,
        tankCapacity: 60,
        pitSvFuel: 35,
        pitSvFuelFill: true,
      })
    ).toBe(20);
  });
});

describe('pitStateFor', () => {
  it('is hidden when the fuel already reaches the finish', () => {
    expect(pitStateFor({ ...base, lapsRemaining: 5 })).toBe('hidden');
  });

  it('is closed while a full tank could not cover the rest', () => {
    expect(pitStateFor({ ...base, lapsRemaining: 20, tankCapacity: 60 })).toBe(
      'closed'
    );
  });

  it('is open once a full tank covers the rest', () => {
    expect(pitStateFor({ ...base, lapsRemaining: 13, tankCapacity: 60 })).toBe(
      'open'
    );
  });

  it('says box now when the fuel will not last another full lap', () => {
    expect(
      pitStateFor({
        ...base,
        fuelLevel: 9,
        lapsRemaining: 10,
        tankCapacity: 60,
      })
    ).toBe('now');
  });
});
