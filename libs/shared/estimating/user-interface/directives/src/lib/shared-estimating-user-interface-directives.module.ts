import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { MEPTimeFormattedTooltipDirective } from './components/mep-time-formatted-tooltip.directive';
import { featureScopeFactory } from './transloco.scope';

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
  ],
  declarations: [
    MEPTimeFormattedTooltipDirective,
  ],
  exports: [MEPTimeFormattedTooltipDirective],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class SharedEstimatingUserInterfaceDirectivesModule {}
