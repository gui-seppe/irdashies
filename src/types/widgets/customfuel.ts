import { defineWidgetManifest } from './types';

export default defineWidgetManifest({
  id: 'customfuel',
  // Fuel at End reads iRacing's pit service refuel amount (PitSvFuel).
  simulators: ['iracing'],
  name: 'Custom Fuel',
  category: 'Fuel',
  enabled: false,
  layout: {
    x: 1102,
    y: 760,
    width: 400,
    height: 160,
  },
  config: {
    background: { opacity: 80 },
    showOnlyWhenOnTrack: true,
    sessionVisibility: {
      race: true,
      loneQualify: true,
      openQualify: true,
      practice: true,
      offlineTesting: true,
    },
  },
  properties: {
    'background.opacity': {
      type: 'number',
      label: 'Background Opacity',
      description: 'Opacity of the widget background.',
      min: 0,
      max: 100,
      step: 5,
      units: '%',
    },
    showOnlyWhenOnTrack: {
      type: 'boolean',
      label: 'Show Only When On Track',
      description: 'Hide the widget while you are in the garage or spectating.',
    },
  },
});
