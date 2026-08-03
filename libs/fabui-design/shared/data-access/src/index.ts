export * from './lib/fabui-data-access.module';

// NgRx State
export * from './lib/+state/actions';
export * from './lib/+state/effects';
export * from './lib/+state/facade';
export * from './lib/+state/selectors';
export * from './lib/+state/reducer';
export * from './lib/+state/service';

// Assembly State
export * from './lib/+state/assembly';

// Services
// FabUi3DViewerService lives in the fabui viewer lib (single copy for both
// apps); re-exported so existing fabui-design imports keep working.
// Dependency direction is ONE-WAY: fabui-design -> fabui. Never the reverse.
export { FabUi3DViewerService } from '@hcworkspace/fabui/bill-of-materials/data-access';
export * from './lib/services/assembly';
export * from './lib/services/bom';
export * from './lib/services/viewer';
export * from './lib/services/tag-standards.service';
export * from './lib/services/trimble-materials.service';
export * from './lib/services/panel-coordination.service';
export * from './lib/services/wp-creation-context.service';
export * from './lib/services/dashboard-model-context.service';
export * from './lib/services/wp-focus-context.service';
export * from './lib/services/focus-navigation-context.service';
export * from './lib/services/navigation-origin.service';
export * from './lib/services/model-classification';

// Mappers (Corsa / fabui project wire)
export * from './lib/mappers/project.mapper';
export * from './lib/mappers/map-fab-item-to-work-package';

// Model-linked WP registry (prototype / May26)
export * from './lib/mock-data/model-work-packages.mock';
export * from './lib/utils/shift-prototype-wp-dates';

// HTTP: Corsa-scoped auth
export { CorsaBearerInterceptor } from './lib/interceptors/corsa-bearer.interceptor';

// Models
export * from './lib/models/project.model';
export * from './lib/models/card.model';
export * from './lib/models/assembly.model';
export * from './lib/models/viewer-state.model';

// Utilities (Geometry, Math)
export * from './lib/util';

// Mock Data
export * from './lib/mock-database.data';
