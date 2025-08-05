import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { SharedContentProviderTopazDiscoveryDataAccessModule } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { featureScopeFactory } from './transloco.scope';
import { SharedEstimatingContentProviderItemLibraryFeatureModule } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    SharedContentProviderTopazDiscoveryDataAccessModule,
    SharedEstimatingContentProviderItemLibraryFeatureModule,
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
