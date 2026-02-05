import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { featureScopeFactory } from './transloco.scope';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { LaborHoursCellTemplateComponent } from '@hcworkspace/shared/estimating/user-interface/content';

@NgModule({
  imports: [CommonModule, TranslocoModule, TranslocoLocaleModule, LaborHoursCellTemplateComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class SharedEstimatingContentProviderTopazComponentFeatureModule {}
