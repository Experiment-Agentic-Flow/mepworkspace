import { NgModule } from '@angular/core';
// KEEP UNUSED IMPORTS, THEY WILL BE NEEDED WHEN AN OVERRIDE IS ACTIVE
import {
  AUTHENTICATION_HOST_URI_OVERRIDE,
  AUTHORIZATION_HOST_URI_OVERRIDE,
} from '@hcworkspace/shared-platform-mep-authenticate-tokens';
import { LICENSE_HOST_URI_OVERRIDE } from '@hcworkspace/shared-platform-mep-license-tokens';

@NgModule({
  providers: [
    // Overrides
    // { provide: AUTHORIZATION_HOST_URI_OVERRIDE, useValue: 'http://localhost:49791' },
    // { provide: AUTHENTICATION_HOST_URI_OVERRIDE, useValue: 'http://localhost:57642' },
    // { provide: LICENSE_HOST_URI_OVERRIDE, useValue: 'http://localhost:5000' },
  ],
})
export class AppEndpointModule {}
