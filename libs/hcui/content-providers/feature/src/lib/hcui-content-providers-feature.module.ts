import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { HcuiContentProviderBuildingDataDataAccessModule } from '@hcworkspace/hcui/content-provider/building-data/data-access';
import { SharedContentProvidersLuckinsDataAccessModule } from '@hcworkspace/hcui/content-providers/luckins/data-access';
import { HcuiContentProvidersTopazComponentDataAccessModule } from '@hcworkspace/hcui/content-providers/topaz-component/data-access';
import { SharedContentProviderTopazDiscoveryDataAccessModule } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { overrideTranslations, scopeLoader, scopeName } from './transloco.scope';
@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
    HcuiContentProviderBuildingDataDataAccessModule,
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
