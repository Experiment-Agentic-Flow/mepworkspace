import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedContentProviderTopazAssembliesDataAccessModule } from '@hcworkspace/shared/content/provider/topaz/assemblies/data-access';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { featureScopeFactory } from './transloco.scope';
import { TopazAssembliesApi } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/api';
import { TopazAssembliesApiService } from './api-services/topaz-assemblies-api.service';

@NgModule({
  imports: [CommonModule, TranslocoModule, SharedContentProviderTopazAssembliesDataAccessModule],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
    { provide: TopazAssembliesApi, useExisting: TopazAssembliesApiService }
  ],
})
export class SharedEstimatingContentProviderTopazAssembliesFeatureModule {}
