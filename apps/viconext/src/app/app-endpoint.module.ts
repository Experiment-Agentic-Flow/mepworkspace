import { NgModule } from '@angular/core';
// KEEP UNUSED IMPORTS, THEY WILL BE NEEDED WHEN AN OVERRIDE IS ACTIVE
import { ANNOTATION_STYLES_HOST_URI_OVERRIDE } from '@hcworkspace/shared/estimating/annotation-styles/tokens';
import { ANNOTATIONS_HOST_URI_OVERRIDE } from '@hcworkspace/shared/estimating/annotations/tokens';
import { PATTERN_HOST_URI_OVERRIDE } from '@hcworkspace/shared/estimating/autocount/tokens';
import {
  CONVERSION_HOST_URI_OVERRIDE,
  DRAWINGS_HOST_URI_OVERRIDE,
  TRIMBLE_NOTIFICATIONS_HOST_URI_OVERRIDE,
} from '@hcworkspace/shared/estimating/drawings/tokens';
import { SYMBOL_POINTS_HOST_URI_OVERRIDE } from '@hcworkspace/shared/estimating/symbol-points/tokens';
import { APPLICATION_SETTINGS_HOST_URI_OVERRIDE } from '@hcworkspace/shared/application-settings/tokens';

@NgModule({
  providers: [
    // Overrides
    // { provide: ANNOTATION_STYLES_HOST_URI_OVERRIDE, useValue: 'https://localhost:36713' },
    // { provide: ANNOTATIONS_HOST_URI_OVERRIDE, useValue: 'http://localhost:12485' },
    // { provide: DRAWINGS_HOST_URI_OVERRIDE, useValue: 'http://localhost:29791' },
    // { provide: CONVERSION_HOST_URI_OVERRIDE, useValue: 'http://localhost:47162' },
    // { provide: PATTERN_HOST_URI_OVERRIDE, useValue: 'http://localhost:60088' },
    // { provide: SYMBOL_POINTS_HOST_URI_OVERRIDE, useValue: 'http://localhost:7966' },
    // { provide: TRIMBLE_NOTIFICATIONS_HOST_URI_OVERRIDE, useValue: 'http://localhost:57009' },
    // { provide: APPLICATION_SETTINGS_HOST_URI_OVERRIDE, useValue: 'http://localhost:50009/applicationsettings' },
  ],
})
export class AppEndpointModule {}
