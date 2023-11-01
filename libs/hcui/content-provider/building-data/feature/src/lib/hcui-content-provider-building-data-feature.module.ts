import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { featureScopeFactory } from './transloco.scope';

@NgModule({
  imports: [CommonModule, TranslocoModule, TranslocoLocaleModule.forRoot()],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class HcuiContentProviderBuildingDataFeatureModule {}
