import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { featureScopeFactory } from './transloco.scope';
import { LaborHelper } from './utils/labor-helper.service';

@NgModule({
  imports: [CommonModule, TranslocoModule],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
    LaborHelper,
  ],
})
export class SharedEstimatingContentProviderItemLibraryFeatureModule {}
