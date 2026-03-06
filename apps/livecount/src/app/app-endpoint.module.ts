import { NgModule } from '@angular/core';
// KEEP UNUSED IMPORTS, THEY WILL BE NEEDED WHEN AN OVERRIDE IS ACTIVE
import {
  ANNOTATIONS_HOST_URI_OVERRIDE,
  MEASUREMENT_REPORT_HOST_URI_OVERRIDE,
} from '@hcworkspace/shared/estimating/annotations/tokens';
import { PATTERN_HOST_URI_OVERRIDE } from '@hcworkspace/shared/estimating/autocount/tokens';
import {
  CONVERSION_HOST_URI_OVERRIDE,
  DRAWINGS_HOST_URI_OVERRIDE,
  NOTIFICATIONS_DOTNET_CORE_HOST_URI_OVERRIDE,
} from '@hcworkspace/shared/estimating/drawings/tokens';
import { DRAWING_COMPARE_HOST_URI_OVERRIDE } from '@hcworkspace/shared/estimating/drawing-compare/tokens';
import {
  COPYJOB_ORCHESTRATOR_HOST_URI_OVERRIDE,
  ESTIMATE_DATA_HOST_URI_OVERRIDE,
} from '@hcworkspace/shared/estimating/estimates/tokens';
import { SYMBOL_POINTS_HOST_URI_OVERRIDE } from '@hcworkspace/shared/estimating/symbol-points/tokens';
import { TERMS_OF_SERVICE_HOST_URI_OVERRIDE } from '@hcworkspace/shared/platform/terms-of-service/tokens';
import { APPLICATION_SETTINGS_HOST_URI_OVERRIDE } from '@hcworkspace/shared/application-settings/tokens';
import { QUANTITY_TAKEOFF_HOST_URI_OVERRIDE } from '@hcworkspace/livecount/quantity-takeoff/tokens';
import {
  MODEL3D_QUANTITY_TAKEOFF_HOST_URI_OVERRIDE,
  MODEL3D_QUANTITY_TAKEOFF_SAGA_HUB_HOST_URI_OVERRIDE,
} from '@hcworkspace/livecount/models/tokens';
import {
  AUTHORIZATION_HOST_URI_OVERRIDE,
  AUTHENTICATION_HOST_URI_OVERRIDE,
} from '@hcworkspace/shared/platform/mep-authenticate/tokens';
import { LICENSE_HOST_URI_OVERRIDE } from '@hcworkspace/shared/platform/mep-license/tokens';
import { ASSEMBLY_HOST_URI_OVERRIDE } from '@hcworkspace/shared/estimating/content/assembly-library/tokens';
import { SCHEDULES_HOST_URI_OVERRIDE } from '@hcworkspace/shared/estimating/schedules/tokens';
import { LIST_MANAGEMENT_HOST_OVERRIDE_URI } from '@hcworkspace/shared/content/list-management/tokens';

@NgModule({
  providers: [
    // Overrides
    // { provide: ANNOTATIONS_HOST_URI_OVERRIDE, useValue: 'http://localhost:12485' },
    // { provide: DRAWING_COMPARE_HOST_URI_OVERRIDE, useValue: 'https://localhost:47353' },
    // { provide: DRAWINGS_HOST_URI_OVERRIDE, useValue: 'http://localhost:29791' },
    // { provide: CONVERSION_HOST_URI_OVERRIDE, useValue: 'http://localhost:47162' },
    // { provide: COPYJOB_ORCHESTRATOR_HOST_URI_OVERRIDE, useValue: 'http://localhost:59445' },
    // { provide: MEASUREMENT_REPORT_HOST_URI_OVERRIDE, useValue: 'https://localhost:50020' },
    // { provide: PATTERN_HOST_URI_OVERRIDE, useValue: 'http://localhost:60088' },
    // { provide: SYMBOL_POINTS_HOST_URI_OVERRIDE, useValue: 'http://localhost:7966' },
    // { provide: TERMS_OF_SERVICE_HOST_URI_OVERRIDE, useValue: 'https://localhost:50010' },
    // { provide: NOTIFICATIONS_DOTNET_CORE_HOST_URI_OVERRIDE, useValue: 'http://localhost:57009' },
    // { provide: ESTIMATE_DATA_HOST_URI_OVERRIDE, useValue: 'https://localhost:50013' },
    // { provide: APPLICATION_SETTINGS_HOST_URI_OVERRIDE, useValue: 'http://localhost:50009' },
    // { provide: QUANTITY_TAKEOFF_HOST_URI_OVERRIDE, useValue: 'https://localhost:11588' },
    // { provide: MODEL3D_QUANTITY_TAKEOFF_HOST_URI_OVERRIDE, useValue: 'https://localhost:11588' },
    // { provide: MODEL3D_QUANTITY_TAKEOFF_SAGA_HUB_HOST_URI_OVERRIDE, useValue: 'https://localhost:9257' },
    // { provide: AUTHORIZATION_HOST_URI_OVERRIDE, useValue: 'http://localhost:49791' },
    // { provide: AUTHENTICATION_HOST_URI_OVERRIDE, useValue: 'http://localhost:57642' },
    // { provide: LICENSE_HOST_URI_OVERRIDE, useValue: 'http://localhost:5000' },
    // { provide: ASSEMBLY_HOST_URI_OVERRIDE, useValue: 'https://localhost:55272' },
    // { provide: SCHEDULES_HOST_URI_OVERRIDE, useValue: 'https://localhost:55272' },
    // { provide: LIST_MANAGEMENT_HOST_OVERRIDE_URI, useValue: 'https://localhost:57296' },
  ],
})
export class AppEndpointModule {}
