import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { SharedContentProviderTopazDiscoveryDataAccessModule } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { DxTemplateModule } from 'devextreme-angular';
import { ModelSourcesTemplateComponent } from './templates/model-sources-template.component';

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
    SharedContentProviderTopazDiscoveryDataAccessModule,
    DxTemplateModule,
  ],
  declarations: [ModelSourcesTemplateComponent],
  exports: [ModelSourcesTemplateComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})
export class CtuiContentProvidersFeatureModule {}
