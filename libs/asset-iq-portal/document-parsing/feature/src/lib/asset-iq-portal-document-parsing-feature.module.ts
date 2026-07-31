import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DocumentParsingPlaceholderComponent } from './containers/document-parsing-placeholder.component';
import { documentParsingFeatureRoutes } from './document-parsing.routes';
import { featureScopeFactory } from './transloco.scope';

export { documentParsingFeatureRoutes } from './document-parsing.routes';

@NgModule({
  imports: [CommonModule, TranslocoModule, TranslocoLocaleModule, RouterModule.forChild(documentParsingFeatureRoutes)],
  declarations: [DocumentParsingPlaceholderComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AssetIqPortalDocumentParsingFeatureModule {}
