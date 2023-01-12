import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedContentProvidersBuildingDataDataAccessModule } from '@hcworkspace/hcui/content-providers/building-data/data-access';
import { SharedContentProvidersLuckinsDataAccessModule } from '@hcworkspace/hcui/content-providers/luckins/data-access';
import { HcuiContentProvidersTopazComponentDataAccessModule } from '@hcworkspace/hcui/content-providers/topaz-component/data-access';
import { SharedContentProviderTopazDiscoveryDataAccessModule } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { HcuiContentProvidersMyContentDataAccessModule } from '@hcworkspace/hcui/content-providers/my-content/data-access';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { overrideTranslations, scopeLoader, scopeName } from './transloco.scope';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
    HcuiContentProvidersMyContentDataAccessModule,
    SharedContentProvidersBuildingDataDataAccessModule,
    SharedContentProvidersLuckinsDataAccessModule,
    HcuiContentProvidersTopazComponentDataAccessModule,
    SharedContentProviderTopazDiscoveryDataAccessModule,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: scopeName,
        loader: scopeLoader,
      },
      multi: true,
    },
  ],
})
export class HcuiContentProvidersFeatureModule {
  static overrideTranslations(translation: any) {
    overrideTranslations(translation);
  }
}
