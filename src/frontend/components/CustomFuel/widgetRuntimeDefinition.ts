import type { WidgetRuntimeDefinition } from '../../widgetRuntime';

export default {
  id: 'customfuel',
  // Session visibility reads the session type from the session data.
  sessionData: true,
  // Same feed as the Fuel Calculator, which also carries the pit service
  // refuel amount this widget's Fuel at End column uses.
  channels: ['fuel.projection'],
  ratePreset: 'gapTiming',
} satisfies WidgetRuntimeDefinition;
