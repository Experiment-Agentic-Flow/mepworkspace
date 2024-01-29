import { NgModule } from '@angular/core';
// KEEP UNUSED IMPORTS, THEY WILL BE NEEDED WHEN AN OVERRIDE IS ACTIVE
import { ANNOTATION_STYLES_HOST_URI_OVERRIDE } from '@hcworkspace/shared/estimating/annotation-styles/tokens';
import {
  ANNOTATIONS_HOST_URI_OVERRIDE,
  MEASUREMENT_REPORT_HOST_URI_OVERRIDE,
} from '@hcworkspace/shared/estimating/annotations/tokens';
import { TERMS_OF_SERVICE_HOST_URI_OVERRIDE } from '@hcworkspace/shared/platform/terms-of-service/tokens';
import { COPYJOB_ORCHESTRATOR_HOST_URI_OVERRIDE, COPYJOB_SAGA_HUB_HOST_URI_OVERRIDE } from '@hcworkspace/shared/estimating/estimates/tokens';

@NgModule({
  providers: [
    // Overrides
    // { provide: ANNOTATIONS_HOST_URI_OVERRIDE, useValue: 'http://localhost:12485' },
    // { provide: ANNOTATION_STYLES_HOST_URI_OVERRIDE, useValue: 'https://localhost:36713' },
    // { provide: MEASUREMENT_REPORT_HOST_URI_OVERRIDE, useValue: 'https://localhost:50020' },
    // { provide: TERMS_OF_SERVICE_HOST_URI_OVERRIDE, useValue: 'https://localhost:50010' },
    // { provide: COPYJOB_ORCHESTRATOR_HOST_URI_OVERRIDE, useValue: 'https://localhost:59445' },
    // { provide: COPYJOB_SAGA_HUB_HOST_URI_OVERRIDE, useValue: 'https://localhost:59445' },
  ],
})
export class AppEndpointModule {}
