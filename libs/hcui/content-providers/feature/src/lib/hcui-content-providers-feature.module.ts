import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { HcuiContentProviderBuildingDataDataAccessModule } from '@hcworkspace/hcui/content-provider/building-data/data-access';
import { SharedContentProvidersLuckinsDataAccessModule } from '@hcworkspace/hcui/content-provider/luckins/data-access';
import { SharedContentProviderTopazDiscoveryDataAccessModule } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { featureScopeFactory } from './transloco.scope';
@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
    HcuiContentProviderBuildingDataDataAccessModule,
    SharedContentProvidersLuckinsDataAccessModule,
    SharedContentProviderTopazDiscoveryDataAccessModule,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class HcuiContentProvidersFeatureModule {}
