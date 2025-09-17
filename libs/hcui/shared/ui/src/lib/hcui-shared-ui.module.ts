import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { DxAccordionModule } from 'devextreme-angular';
import { AccordionComponent } from './components/accordion/accordion.component';
import { featureScopeFactory } from './transloco.scope';

@NgModule({
  imports: [CommonModule, DxAccordionModule],
  declarations: [AccordionComponent],
  exports: [AccordionComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class HcuiSharedLegacyUiModule {}
