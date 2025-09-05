import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from './transloco.scope';
import { FavoriteListsApi } from '@hcworkspace/shared/estimating/content-provider/favorite-lists/api';
import { FavoriteListsApiService } from './api-services/favorite-lists-api.service';

@NgModule({
  imports: [CommonModule, TranslocoModule],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
    { provide: FavoriteListsApi , useExisting: FavoriteListsApiService  }
  ],
})
export class SharedEstimatingContentProviderFavoriteListsFeatureModule {}
