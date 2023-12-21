import { NgModule } from '@angular/core';
// KEEP UNUSED IMPORTS, THEY WILL BE NEEDED WHEN AN OVERRIDE IS ACTIVE
import { ESTIMATE_LINE_ITEM_HOST_URI_OVERRIDE } from '@hcworkspace/hcui/takeoff/tokens';

@NgModule({
  providers: [
    // Overrides
    //{ provide: ESTIMATE_LINE_ITEM_HOST_URI_OVERRIDE, useValue: 'https://localhost:50649' },
  ],
})
export class AppEndpointModule {}