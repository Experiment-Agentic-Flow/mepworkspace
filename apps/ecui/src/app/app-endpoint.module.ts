import { NgModule } from '@angular/core';
// KEEP UNUSED IMPORTS, THEY WILL BE NEEDED WHEN AN OVERRIDE IS ACTIVE
import { ANNOTATION_STYLES_HOST_URI_OVERRIDE } from '@hcworkspace/shared/estimating/annotation-styles/tokens'
import { MEASUREMENT_REPORT_HOST_URI_OVERRIDE } from '@hcworkspace/shared/estimating/annotations/tokens';
import { TERMS_OF_SERVICE_HOST_URI_OVERRIDE } from '@hcworkspace/shared/platform/terms-of-service/tokens';

@NgModule({
  providers: [
    // Overrides
    //{ provide: ANNOTATION_STYLES_HOST_URI_OVERRIDE, useValue: 'https://localhost:36713' },
    // { provide: MEASUREMENT_REPORT_HOST_URI_OVERRIDE, useValue: 'https://localhost:50020' },
    //{ provide: TERMS_OF_SERVICE_HOST_URI_OVERRIDE, useValue: 'https://localhost:50010' },
  ],
})
export class AppEndpointModule {}
