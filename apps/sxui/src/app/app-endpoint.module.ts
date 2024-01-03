import { NgModule } from '@angular/core';
// KEEP UNUSED IMPORTS, THEY WILL BE NEEDED WHEN AN OVERRIDE IS ACTIVE
import { PROCUREMENT_MANAGER_HOST_OVERRIDE_URI } from '@hcworkspace/shared/content/distributor/management/tokens';
import { TERMS_OF_SERVICE_HOST_URI_OVERRIDE } from '@hcworkspace/shared/platform/terms-of-service/tokens';
@NgModule({
  providers: [
    // Overrides
    //{ provide: PROCUREMENT_MANAGER_HOST_OVERRIDE_URI, useValue: 'https://localhost:39417' },
    //{ provide: TERMS_OF_SERVICE_HOST_URI_OVERRIDE, useValue: 'https://localhost:50010' },  
  ],
})
export class AppEndpointModule {}
