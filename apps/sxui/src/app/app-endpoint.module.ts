import { NgModule } from '@angular/core';
// KEEP UNUSED IMPORTS, THEY WILL BE NEEDED WHEN AN OVERRIDE IS ACTIVE
import {
  CONTRACTOR_INTEGRATION_BASE_URI,
  DISTRIBUTOR_BASE_URI,
  PROCUREMENT_MANAGER_HOST_OVERRIDE_URI,
  PROCUREMENT_MANAGER_SIGNALR_HOST_OVERRIDE_URI,
  RELATIONSHIP_MANAGER_BASE_URI,
} from '@hcworkspace/shared/content/distributor/management/tokens';
import { TERMS_OF_SERVICE_HOST_URI_OVERRIDE } from '@hcworkspace/shared/platform/terms-of-service/tokens';
import {
  PRICING_MANAGER_HOST_OVERRIDE_URI,
  PRICING_MANAGER_SIGNALR_HOST_OVERRIDE_URI,
} from '@hcworkspace/shared/content/distributor/pricing/tokens';
import { DISTRIBUTOR_INTEGRATION_BASE_URI } from '@hcworkspace/sxui/procurement-projects/tokens';
import { CONTRACTOR_BASE_URI, DISTRIBUTOR_FILE_BASE_URI } from '@hcworkspace/sxui/manage-contractors/tokens';
import { PROCUREMENT_ORDER_BASE_URI } from '@hcworkspace/sxui/orders/tokens';
import { APPLICATION_SETTINGS_HOST_URI_OVERRIDE } from '@hcworkspace/shared/application-settings/tokens';
import {
  AUTHORIZATION_HOST_URI_OVERRIDE,
  AUTHENTICATION_HOST_URI_OVERRIDE,
} from '@hcworkspace/shared/platform/mep-authenticate/tokens';
import { LICENSE_HOST_URI_OVERRIDE } from '@hcworkspace/shared/platform/mep-license/tokens';

@NgModule({
  providers: [
    // Overrides
    //{ provide: PROCUREMENT_MANAGER_HOST_OVERRIDE_URI, useValue: 'http://localhost:39417' },
    //{ provide: PROCUREMENT_MANAGER_SIGNALR_HOST_OVERRIDE_URI, useValue: 'http://localhost:39417' },
    //{ provide: TERMS_OF_SERVICE_HOST_URI_OVERRIDE, useValue: 'https://localhost:50010' },
    //{ provide: PRICING_MANAGER_HOST_OVERRIDE_URI, useValue: 'http://localhost:60015'}
    //{ provide: PRICING_MANAGER_SIGNALR_HOST_OVERRIDE_URI, useValue: 'http://localhost:60015'},
    //{ provide: DISTRIBUTOR_INTEGRATION_BASE_URI, useValue: 'http://localhost:50001' },
    //{ provide: RELATIONSHIP_MANAGER_BASE_URI, useValue: 'http://localhost:6248' },
    //{ provide: DISTRIBUTOR_BASE_URI, useValue: 'http://localhost:10025' },
    //{ provide: CONTRACTOR_BASE_URI, useValue: 'http://localhost:19035' },
    //{ provide: CONTRACTOR_INTEGRATION_BASE_URI, useValue: 'https://localhost:5001'},
    //{ provide: PROCUREMENT_ORDER_BASE_URI, useValue: 'http://localhost:52104' },
    //{ provide: DISTRIBUTOR_FILE_BASE_URI, useValue: 'https://localhost:2592' },
    //{ provide: APPLICATION_SETTINGS_HOST_URI_OVERRIDE, useValue: 'http://localhost:50009' },
    //{ provide: AUTHORIZATION_HOST_URI_OVERRIDE, useValue: 'http://localhost:49791' },
    //{ provide: AUTHENTICATION_HOST_URI_OVERRIDE, useValue: 'http://localhost:57642' },
    //{ provide: LICENSE_HOST_URI_OVERRIDE, useValue: 'http://localhost:5000' },
  ],
})
export class AppEndpointModule {}
