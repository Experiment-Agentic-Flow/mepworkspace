import { NgModule } from '@angular/core';
// KEEP UNUSED IMPORTS, THEY WILL BE NEEDED WHEN AN OVERRIDE IS ACTIVE
import {
  TAKEOFF_ORCHESTRATOR_HOST_URI_OVERRIDE,
  TAKEOFF_SAGA_HUB_HOST_URI_OVERRIDE,
} from '@hcworkspace/hcui/takeoff/orchestrator/tokens';
import { ESTIMATE_BOM_TRANSFER_HOST_URI_OVERRIDE } from '@hcworkspace/hcui/takeoff/summary/tokens';
import { ESTIMATE_LINE_ITEM_HOST_URI_OVERRIDE } from '@hcworkspace/hcui/takeoff/tokens';
import { WBS_REFERENCE_DATA_HOST_URI_OVERRIDE } from '@hcworkspace/hcui/wbs/tokens';
import {
  CONTRACTOR_INTEGRATION_BASE_URI,
  DISTRIBUTOR_BASE_URI,
  PROCUREMENT_MANAGER_HOST_OVERRIDE_URI,
  PROCUREMENT_MANAGER_SIGNALR_HOST_OVERRIDE_URI,
  RELATIONSHIP_MANAGER_BASE_URI,
} from '@hcworkspace/shared/content/distributor/management/tokens';
import {
  PRICING_MANAGER_HOST_OVERRIDE_URI,
  PRICING_MANAGER_SIGNALR_HOST_OVERRIDE_URI,
} from '@hcworkspace/shared/content/distributor/pricing/tokens';
import { LIST_MANAGEMENT_HOST_OVERRIDE_URI } from '@hcworkspace/shared/content/list-management/tokens';
import {
  ANNOTATIONS_HOST_URI_OVERRIDE,
  MEASUREMENT_REPORT_HOST_URI_OVERRIDE,
} from '@hcworkspace/shared/estimating/annotations/tokens';
import { PATTERN_HOST_URI_OVERRIDE } from '@hcworkspace/shared/estimating/autocount/tokens';
import {
  CONVERSION_HOST_URI_OVERRIDE,
  DRAWINGS_HOST_URI_OVERRIDE,
  NOTIFICATIONS_DOTNET_CORE_HOST_URI_OVERRIDE,
} from '@hcworkspace/shared/estimating/drawings/tokens';
import { DRAWING_COMPARE_HOST_URI_OVERRIDE } from '@hcworkspace/shared/estimating/drawing-compare/tokens';
import { SYMBOL_POINTS_HOST_URI_OVERRIDE } from '@hcworkspace/shared/estimating/symbol-points/tokens';
import { CONTACTS_CONFIG_HOST_URI_OVERRIDE } from '@hcworkspace/shared/platform/mep-contacts/tokens';
import { TERMS_OF_SERVICE_HOST_URI_OVERRIDE } from '@hcworkspace/shared/platform/terms-of-service/tokens';
import {
  CLOSEOUT_CONFIG_HOST_URI_OVERRIDE,
  CLOSEOUT_HUB_HOST_URI_OVERRIDE,
  CLOSEOUT_BID_BREAKDOWN_CALCULATION_HUB_HOST_URI_OVERRIDE,
} from '@hcworkspace/hcui/closeout/tokens';
import {
  ESTIMATE_DATA_HOST_URI_OVERRIDE,
  ESTIMATE_DATA_SAGA_HUB_HOST_URI_OVERRIDE,
} from '@hcworkspace/shared/estimating/estimates/tokens';
import { APPLICATION_SETTINGS_HOST_URI_OVERRIDE } from '@hcworkspace/shared/application-settings/tokens';
import { MCAA_WEBLEM_HOST_OVERRIDE_URI } from '@hcworkspace/hcui/mcaa/tokens';
import { ASSEMBLY_HOST_URI_OVERRIDE } from '@hcworkspace/shared/estimating/content/assembly-library/tokens';
import { IMPORT_ITEMS_HOST_URI_OVERRIDE } from '@hcworkspace/shared/estimating/content/item-library/tokens';
import {
  AUTHENTICATION_HOST_URI_OVERRIDE,
  AUTHORIZATION_HOST_URI_OVERRIDE,
} from '@hcworkspace/shared/platform/mep-authenticate/tokens';
import { LICENSE_HOST_URI_OVERRIDE } from '@hcworkspace/shared/platform/mep-license/tokens';
import { REPORTS_MANAGER_SERVICE_HOST_URI_OVERRIDE } from '@hcworkspace/hcui/shared/reports/tokens';
import { SCHEDULES_HOST_URI_OVERRIDE } from '@hcworkspace/shared/estimating/schedules/tokens';

@NgModule({
  providers: [
    // Overrides
    // { provide: ANNOTATIONS_HOST_URI_OVERRIDE, useValue: 'http://localhost:12485' },
    // { provide: APPLICATION_SETTINGS_HOST_URI_OVERRIDE, useValue: 'http://localhost:50009' },
    // { provide: ASSEMBLY_HOST_URI_OVERRIDE, useValue: 'https://localhost:55272' },
    // { provide: AUTHENTICATION_HOST_URI_OVERRIDE, useValue: 'http://localhost:57642' },
    // { provide: AUTHORIZATION_HOST_URI_OVERRIDE, useValue: 'http://localhost:49791' },
    // { provide: CLOSEOUT_CONFIG_HOST_URI_OVERRIDE, useValue: 'http://localhost:50011' },
    // { provide: CLOSEOUT_HUB_HOST_URI_OVERRIDE, useValue: 'http://localhost:50011' },
    // { provide: CLOSEOUT_BID_BREAKDOWN_CALCULATION_HUB_HOST_URI_OVERRIDE, useValue: 'http://localhost:34822' },
    // { provide: CONTACTS_CONFIG_HOST_URI_OVERRIDE, useValue: 'http://localhost:49791' },
    // { provide: CONTRACTOR_INTEGRATION_BASE_URI, useValue: 'https://localhost:5001' }
    // { provide: CONVERSION_HOST_URI_OVERRIDE, useValue: 'http://localhost:47162' },
    // { provide: DISTRIBUTOR_BASE_URI, useValue: 'http://localhost:10025' }
    // { provide: DRAWING_COMPARE_HOST_URI_OVERRIDE, useValue: 'https://localhost:47353' },
    // { provide: DRAWINGS_HOST_URI_OVERRIDE, useValue: 'http://localhost:29791' },
    // { provide: ESTIMATE_DATA_HOST_URI_OVERRIDE, useValue: 'https://localhost:50013' },
    // { provide: ESTIMATE_DATA_SAGA_HUB_HOST_URI_OVERRIDE, useValue: 'https://localhost:50013' },
    // { provide: ESTIMATE_BOM_TRANSFER_HOST_URI_OVERRIDE, useValue: 'https://localhost:7254' },
    // { provide: ESTIMATE_LINE_ITEM_HOST_URI_OVERRIDE, useValue: 'https://localhost:50649' },
    // { provide: IMPORT_ITEMS_HOST_URI_OVERRIDE, useValue: 'https://localhost:48959' },
    // { provide: LICENSE_HOST_URI_OVERRIDE, useValue: 'http://localhost:5000' },
    // { provide: LIST_MANAGEMENT_HOST_OVERRIDE_URI, useValue: 'https://localhost:57296' },
    // { provide: MCAA_WEBLEM_HOST_OVERRIDE_URI, useValue: 'http://localhost:49792' }
    // { provide: MEASUREMENT_REPORT_HOST_URI_OVERRIDE, useValue: 'https://localhost:50020' },
    // { provide: PATTERN_HOST_URI_OVERRIDE, useValue: 'http://localhost:60088' },
    // { provide: PRICING_MANAGER_HOST_OVERRIDE_URI, useValue: 'http://localhost:60015' },
    // { provide: PRICING_MANAGER_SIGNALR_HOST_OVERRIDE_URI, useValue: 'http://localhost:60015' },
    // { provide: PROCUREMENT_MANAGER_HOST_OVERRIDE_URI, useValue: 'https://localhost:39417' },
    // { provide: PROCUREMENT_MANAGER_SIGNALR_HOST_OVERRIDE_URI, useValue: 'https://localhost:39417' },
    // { provide: REPORTS_MANAGER_SERVICE_HOST_URI_OVERRIDE, useValue: 'https://localhost:11299' },
    // { provide: RELATIONSHIP_MANAGER_BASE_URI, useValue: 'http://localhost:6248' },
    // { provide: SCHEDULES_HOST_URI_OVERRIDE, useValue: 'https://localhost:55272' },
    // { provide: SYMBOL_POINTS_HOST_URI_OVERRIDE, useValue: 'http://localhost:7966' },
    // { provide: TAKEOFF_ORCHESTRATOR_HOST_URI_OVERRIDE, useValue: 'https://localhost:57947' },
    // { provide: TAKEOFF_SAGA_HUB_HOST_URI_OVERRIDE, useValue: 'https://localhost:57947' },
    // { provide: TERMS_OF_SERVICE_HOST_URI_OVERRIDE, useValue: 'https://localhost:50010' },
    // { provide: NOTIFICATIONS_DOTNET_CORE_HOST_URI_OVERRIDE, useValue: 'http://localhost:57009' },
    // { provide: WBS_REFERENCE_DATA_HOST_URI_OVERRIDE, useValue: 'https://localhost:50291' },
  ],
})
export class AppEndpointModule {}
