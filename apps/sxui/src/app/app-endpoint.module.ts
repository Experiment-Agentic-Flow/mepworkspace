import { NgModule } from '@angular/core';
// KEEP UNUSED IMPORTS, THEY WILL BE NEEDED WHEN AN OVERRIDE IS ACTIVE
import { PROCUREMENT_MANAGER_HOST_OVERRIDE_URI } from '@hcworkspace/shared/content/distributor/management/tokens';
@NgModule({
  providers: [
    // Overrides
    //{ provide: PROCUREMENT_MANAGER_HOST_OVERRIDE_URI, useValue: 'https://localhost:39417' },    
  ],
})
export class AppEndpointModule {}
