import type { Meta, StoryObj } from '@storybook/react-vite';
import { CustomFuelView } from './CustomFuel';
import { buildCustomFuelModel, type CustomFuelInput } from './customFuelModel';

// The CAPS reference: 48.56 L in the tank, 30.50 L set in the pit menu.
const reference: CustomFuelInput = {
  fuelLevel: 48.56,
  lapsRemaining: (48.56 + 18.44) / 4.75,
  average: 4.75,
  qualify: 4.81,
  last: 4.78,
  tankCapacity: 0,
  pitSvFuel: 30.5,
  pitSvFuelFill: true,
};

const meta: Meta<typeof CustomFuelView> = {
  component: CustomFuelView,
  decorators: [
    (Story) => (
      <div style={{ width: 400, height: 160 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    fuelLevel: 48.56,
    classLeaderLaps: 26.11,
    overallLeaderLaps: 29.84,
    units: 'L',
    backgroundOpacity: 80,
  },
};
export default meta;
type Story = StoryObj<typeof CustomFuelView>;

export const PitWindowOpen: Story = {
  args: { model: buildCustomFuelModel(reference) },
};

export const PitWindowNotOpen: Story = {
  args: {
    model: buildCustomFuelModel({
      ...reference,
      lapsRemaining: 20,
      tankCapacity: 60,
    }),
  },
};

export const BoxThisLap: Story = {
  args: {
    fuelLevel: 9,
    model: buildCustomFuelModel({
      ...reference,
      fuelLevel: 9,
      lapsRemaining: 10,
      tankCapacity: 60,
    }),
  },
};

export const RefuelTooLow: Story = {
  args: {
    model: buildCustomFuelModel({ ...reference, pitSvFuel: 5 }),
  },
};
