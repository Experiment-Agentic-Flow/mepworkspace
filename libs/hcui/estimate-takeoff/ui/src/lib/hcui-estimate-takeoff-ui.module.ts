import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoModule } from '@ngneat/transloco';
import { RouterModule } from '@angular/router';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TakeoffToolbarComponent } from './components/takeoff-toolbar/takeoff-toolbar.component';
import { DxDataGridModule, DxNumberBoxModule, DxToolbarModule } from 'devextreme-angular';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { TakeoffItemQuantityComponent } from './components/takeoff-item-quantity/takeoff-item-quantity.component';
import { DiscountMultiplierCellTemplateComponent } from './components/templates/discount-multiplier-cell-template.component';
import { TakeoffPricingLaborComponent } from './components/takeoff-pricing-labor/takeoff-pricing-labor.component';
@NgModule({
  imports: [
    CommonModule,
    DxDataGridModule,
    DxToolbarModule,
    DxDataGridModule,
    DxNumberBoxModule,
    RouterModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    AngularSvgIconModule
  ],
  declarations: [
    TakeoffToolbarComponent,
    DiscountMultiplierCellTemplateComponent,
    TakeoffItemQuantityComponent,
    TakeoffPricingLaborComponent
  ],
  exports: [
    TakeoffToolbarComponent,
    DiscountMultiplierCellTemplateComponent,
    TakeoffItemQuantityComponent,
    TakeoffPricingLaborComponent
  ]
})
export class HcuiEstimateTakeoffUiModule {}
