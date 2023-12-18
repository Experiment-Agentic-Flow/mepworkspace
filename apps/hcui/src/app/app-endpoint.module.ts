import { NgModule } from '@angular/core';
// KEEP UNUSED IMPORTS, THEY WILL BE NEEDED WHEN AN OVERRIDE IS ACTIVE
import { ESTIMATE_LINE_ITEM_HOST_URI_OVERRIDE } from '@hcworkspace/hcui/takeoff/tokens';
import { MEASUREMENT_REPORT_BASE_URI, MEASUREMENT_REPORT_HOST_URI_OVERRIDE } from '@hcworkspace/shared/estimating/annotations/tokens';

@NgModule({
  providers: [
    // Overrides
     { provide: MEASUREMENT_REPORT_HOST_URI_OVERRIDE, useValue: 'https://localhost:50649' },
    // { provide: MEASUREMENT_REPORT_BASE_URI, useValue: 'https://localhost:50020' },
  ],
})
export class AppEndpointModule {}
