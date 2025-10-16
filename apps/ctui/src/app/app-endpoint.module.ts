import { NgModule } from '@angular/core';
// KEEP UNUSED IMPORTS, THEY WILL BE NEEDED WHEN AN OVERRIDE IS ACTIVE
import { TERMS_OF_SERVICE_HOST_URI_OVERRIDE } from '@hcworkspace/shared/platform/terms-of-service/tokens';
import { APPLICATION_SETTINGS_HOST_URI_OVERRIDE } from '@hcworkspace/shared/application-settings/tokens';
import { ASSEMBLY_HOST_URI_OVERRIDE } from '@hcworkspace/shared/estimating/content/assembly-library/tokens';
import {
  AUTHORIZATION_HOST_URI_OVERRIDE,
  AUTHENTICATION_HOST_URI_OVERRIDE,
} from '@hcworkspace/shared/platform/mep-authenticate/tokens';
import { LICENSE_HOST_URI_OVERRIDE } from '@hcworkspace/shared/platform/mep-license/tokens';

@NgModule({
  providers: [
    // Overrides
    // { provide: TERMS_OF_SERVICE_HOST_URI_OVERRIDE, useValue: 'https://localhost:50010' },
    // { provide: APPLICATION_SETTINGS_HOST_URI_OVERRIDE, useValue: 'http://localhost:50009' },
    // { provide: ASSEMBLY_HOST_URI_OVERRIDE, useValue: 'https://localhost:55272' },
    // { provide: AUTHORIZATION_HOST_URI_OVERRIDE, useValue: 'http://localhost:49791' },
    // { provide: AUTHENTICATION_HOST_URI_OVERRIDE, useValue: 'http://localhost:57642' },
    // { provide: LICENSE_HOST_URI_OVERRIDE, useValue: 'http://localhost:5000' },
  ],
})
export class AppEndpointModule {}
