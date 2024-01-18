import { NgModule } from '@angular/core';
// KEEP UNUSED IMPORTS, THEY WILL BE NEEDED WHEN AN OVERRIDE IS ACTIVE
import { ANNOTATION_STYLES_HOST_URI_OVERRIDE } from '@hcworkspace/shared/estimating/annotation-styles/tokens';
import { ANNOTATIONS_HOST_URI_OVERRIDE } from '@hcworkspace/shared/estimating/annotations/tokens';

@NgModule({
  providers: [
    // Overrides
    // { provide: ANNOTATIONS_HOST_URI_OVERRIDE, useValue: 'http://localhost:12485' },
    // { provide: ANNOTATION_STYLES_HOST_URI_OVERRIDE, useValue: 'https://localhost:36713' },
  ],
})
export class AppEndpointModule {}
