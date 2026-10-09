import { lazyWidget } from '@irdashies/domain/lazyWidget';
import type { WidgetModule } from '@irdashies/domain';

export default {
  id: 'deltagraph',
  component: lazyWidget(() =>
    import('./DeltaGraph').then((module) => ({ default: module.DeltaGraph }))
  ),
} satisfies WidgetModule;
