import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoModule } from '@ngneat/transloco';
import { RouterModule } from '@angular/router';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TakeoffToolbarComponent } from './components/takeoff-toolbar/takeoff-toolbar.component';
import { DxDataGridModule, DxNumberBoxModule, DxToolbarModule } from 'devextreme-angular';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { TakeoffPricingLaborComponent } from './components/takeoff-pricing-labor/takeoff-pricing-labor.component';

@NgModule({
  imports: [
    CommonModule,
    DxToolbarModule,
    DxDataGridModule,
    DxNumberBoxModule,
    RouterModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    AngularSvgIconModule
  ],
  declarations: [TakeoffToolbarComponent, TakeoffPricingLaborComponent],
  exports: [TakeoffToolbarComponent, TakeoffPricingLaborComponent]
})
export class HcuiEstimateTakeoffUiModule {}
