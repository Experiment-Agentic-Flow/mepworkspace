import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { featureScopeFactory } from './transloco.scope';

@NgModule({
  imports: [CommonModule],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    }
  ]
})
export class HcuiContentProviderLuckinsFeatureModule {}
