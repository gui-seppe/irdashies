import { defineWidgetManifest } from './types';

export default defineWidgetManifest({
  id: 'deltagraph',
  simulators: ['iracing'],
  name: 'Delta Graph',
  category: 'Lap Timing',
  enabled: false,
  layout: {
    x: 400,
    y: 760,
    width: 700,
    height: 170,
  },
  config: {
    background: { opacity: 80 },
    cornerLabelStyle: 'number',
    showLapTime: true,
    showSessionBest: true,
    showPreviousLap: true,
    showOnlyWhenOnTrack: true,
    sessionVisibility: {
      race: true,
      loneQualify: true,
      openQualify: true,
      practice: true,
      offlineTesting: true,
    },
  },
});
