import { defineWidgetManifest } from './types';

export default defineWidgetManifest({
  id: 'cornername',
  simulators: ['iracing', 'lmu'],
  name: 'Corner Names',
  category: 'Track & Navigation',
  enabled: false,
  layout: {
    x: 50,
    y: 50,
    width: 350,
    height: 80,
  },
  config: {
    showCornerNumber: true,
    showProgressBar: true,
    showTrackPct: true,
    fontSize: 18,
    opacity: 0.9,
    showCornerSpeeds: false,
    cornerSpeedUnit: 'auto',
    cornerSpeedLabelStyle: 'number',
    cornerSpeedLayout: 'compact',
    sessionVisibility: {
      race: true,
      loneQualify: true,
      openQualify: true,
      practice: true,
      offlineTesting: true,
    },
  },
  properties: {
    showCornerNumber: {
      type: 'boolean',
      label: 'Show Corner Number',
      description: 'Display the corner number badge (e.g. T1, T3)',
    },
    showProgressBar: {
      type: 'boolean',
      label: 'Show Progress Bar',
      description: 'Display progress through the current section',
    },
    showTrackPct: {
      type: 'boolean',
      label: 'Show Track Percentage',
      description: 'Display overall track position percentage',
    },
    showCornerSpeeds: {
      type: 'boolean',
      label: 'Show Corner Speeds',
      description:
        "Max speed before braking and min speed at the apex for the corner you are in, next to your fastest lap of this session. This lap's numbers update through the corner and hold until the next one. Each session starts fresh, so a race never compares against practice or qualifying; laps through the pits or started mid-lap don't count.",
    },
    cornerSpeedLayout: {
      type: 'enum',
      label: 'Corner Speed Layout',
      description:
        'Compact shows only the numbers, stacked: best lap max (purple), this lap max, best lap min (pink), this lap min. Small enough to sit beside the iRacing pedal graph. Full adds a labelled table under the corner name.',
      options: [
        { label: 'Compact', value: 'compact' },
        { label: 'Full', value: 'full' },
      ],
    },
    cornerSpeedUnit: {
      type: 'enum',
      label: 'Corner Speed Unit',
      options: [
        { label: 'Auto (follow iRacing)', value: 'auto' },
        { label: 'km/h', value: 'km/h' },
        { label: 'mph', value: 'mph' },
      ],
    },
    cornerSpeedLabelStyle: {
      type: 'enum',
      label: 'Corner Speed Label',
      description: 'How the corner the speeds belong to is named',
      options: [
        { label: 'Turn number', value: 'number' },
        { label: 'Name', value: 'name' },
      ],
    },
    fontSize: {
      type: 'number',
      label: 'Font Size',
      description: 'Base font size for corner names (px)',
      control: 'input',
      min: 12,
      max: 32,
      step: 1,
    },
  },
});
