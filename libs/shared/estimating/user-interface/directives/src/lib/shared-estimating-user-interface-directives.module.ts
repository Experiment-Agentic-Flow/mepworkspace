import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DxTemplateModule } from 'devextreme-angular';
import { MEPTimeFormattedTooltipDirective } from './components/mep-time-formatted-tooltip.directive';
import { TimeFormattedTooltipCellTemplateComponent } from './components/time-formatted-tooltip-cell-template/time-formatted-tooltip-cell-template.component';
import { featureScopeFactory } from './transloco.scope';

@NgModule({
  imports: [CommonModule, DxTemplateModule, TranslocoModule, TranslocoLocaleModule],
  declarations: [
    TimeFormattedTooltipCellTemplateComponent,
    MEPTimeFormattedTooltipDirective
  ],
  exports: [
    TimeFormattedTooltipCellTemplateComponent,
    MEPTimeFormattedTooltipDirective
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class SharedEstimatingUserInterfaceDirectivesModule { }
