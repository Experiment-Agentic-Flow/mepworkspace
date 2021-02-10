import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedContentProvidersBuildingDataDataAccessModule } from '@hcworkspace/shared/content-providers/building-data/data-access';
import { SharedContentProvidersLuckinsDataAccessModule } from '@hcworkspace/shared/content-providers/luckins/data-access';
import { SharedContentProvidersTopazDataAccessModule } from '@hcworkspace/shared/content-providers/topaz/data-access';
import { HcuiContentProvidersAssembliesDataAccessModule } from '@hcworkspace/hcui/content-providers/assemblies/data-access';
import { HcuiContentProvidersItemLibraryDataAccessModule } from '@hcworkspace/hcui/content-providers/item-library/data-access';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { overrideTranslations, scopeLoader, scopeName } from './transloco.scope';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    HcuiContentProvidersAssembliesDataAccessModule,
    HcuiContentProvidersItemLibraryDataAccessModule,
    SharedContentProvidersBuildingDataDataAccessModule,
    SharedContentProvidersLuckinsDataAccessModule,
    SharedContentProvidersTopazDataAccessModule
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: scopeName,
        loader: scopeLoader
      },
      multi: true
    }
  ]
})
export class HcuiContentProvidersFeatureModule {
  static overrideTranslations(translation: any) {
    overrideTranslations(translation);
  }
}
