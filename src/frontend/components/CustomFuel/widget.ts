import { lazyWidget } from '@irdashies/domain/lazyWidget';
import type { WidgetModule } from '@irdashies/domain';

export default {
  id: 'customfuel',
  component: lazyWidget(() =>
    import('./CustomFuel').then((module) => ({ default: module.CustomFuel }))
  ),
} satisfies WidgetModule;
