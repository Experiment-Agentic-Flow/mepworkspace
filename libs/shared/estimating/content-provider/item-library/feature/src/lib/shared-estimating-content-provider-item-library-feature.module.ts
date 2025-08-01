import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from './transloco.scope';
import { LaborHelperService } from './utils/labor-helper.service';
import { ItemLibraryApiService } from './api-services/item-library-api.service';
import { ItemLibraryApi } from '@hcworkspace/shared/estimating/content-provider/item-library/api';

@NgModule({
  imports: [CommonModule, TranslocoModule],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
    LaborHelperService,
    { provide: ItemLibraryApi, useExisting: ItemLibraryApiService }
  ],
})
export class SharedEstimatingContentProviderItemLibraryFeatureModule {}
