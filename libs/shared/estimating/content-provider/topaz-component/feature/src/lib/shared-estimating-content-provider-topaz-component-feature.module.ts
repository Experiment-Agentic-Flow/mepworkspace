import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { featureScopeFactory } from './transloco.scope';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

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
export class SharedEstimatingContentProviderTopazComponentFeatureModule {}
