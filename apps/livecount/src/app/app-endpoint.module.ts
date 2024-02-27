import { NgModule } from '@angular/core';
// KEEP UNUSED IMPORTS, THEY WILL BE NEEDED WHEN AN OVERRIDE IS ACTIVE
import { ANNOTATION_STYLES_HOST_URI_OVERRIDE } from '@hcworkspace/shared/estimating/annotation-styles/tokens';
import {
  ANNOTATIONS_HOST_URI_OVERRIDE,
  MEASUREMENT_REPORT_HOST_URI_OVERRIDE,
} from '@hcworkspace/shared/estimating/annotations/tokens';
import { PATTERN_HOST_URI_OVERRIDE } from '@hcworkspace/shared/estimating/autocount/tokens';
import { COPYJOB_ORCHESTRATOR_HOST_URI_OVERRIDE, ESTIMATE_DATA_HOST_URI_OVERRIDE } from '@hcworkspace/shared/estimating/estimates/tokens';
import { SYMBOL_POINTS_HOST_URI_OVERRIDE } from '@hcworkspace/shared/estimating/symbol-points/tokens';
import { TERMS_OF_SERVICE_HOST_URI_OVERRIDE } from '@hcworkspace/shared/platform/terms-of-service/tokens';

@NgModule({
  providers: [
    // Overrides
    // { provide: ANNOTATIONS_HOST_URI_OVERRIDE, useValue: 'http://localhost:12485' },
    // { provide: ANNOTATION_STYLES_HOST_URI_OVERRIDE, useValue: 'https://localhost:36713' },
    // { provide: MEASUREMENT_REPORT_HOST_URI_OVERRIDE, useValue: 'https://localhost:50020' },
    // { provide: TERMS_OF_SERVICE_HOST_URI_OVERRIDE, useValue: 'https://localhost:50010' },
    // { provide: COPYJOB_ORCHESTRATOR_HOST_URI_OVERRIDE, useValue: 'https://localhost:59445' },
    // { provide: SYMBOL_POINTS_HOST_URI_OVERRIDE, useValue: 'http://localhost:7966' },
    // { provide: PATTERN_HOST_URI_OVERRIDE, useValue: 'http://localhost:60088' },
    // { provide: ESTIMATE_DATA_HOST_URI_OVERRIDE, useValue: 'https://localhost:50013' }
  ],
})
export class AppEndpointModule {}
