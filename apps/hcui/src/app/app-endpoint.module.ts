import { NgModule } from '@angular/core';
// KEEP UNUSED IMPORTS, THEY WILL BE NEEDED WHEN AN OVERRIDE IS ACTIVE
import { ESTIMATE_LINE_ITEM_HOST_URI_OVERRIDE } from '@hcworkspace/hcui/takeoff/tokens';
import { ANNOTATION_STYLES_HOST_URI_OVERRIDE } from '@hcworkspace/shared/estimating/annotation-styles/tokens'

@NgModule({
  providers: [
    // Overrides
    //{ provide: ESTIMATE_LINE_ITEM_HOST_URI_OVERRIDE, useValue: 'https://localhost:50649' },
    //{ provide: ANNOTATION_STYLES_HOST_URI_OVERRIDE, useValue: 'https://localhost:36713' },
  ],
})
export class AppEndpointModule {}
