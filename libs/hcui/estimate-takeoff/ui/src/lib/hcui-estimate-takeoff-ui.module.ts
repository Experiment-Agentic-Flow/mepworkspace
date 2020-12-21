import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoModule } from '@ngneat/transloco';
import { RouterModule } from '@angular/router';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TakeoffToolbarComponent } from './components/takeoff-toolbar/takeoff-toolbar.component';
import { DxDataGridModule, DxNumberBoxModule, DxToolbarModule } from 'devextreme-angular';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { DiscountMultiplierCellTemplateComponent } from './components/templates/discount-multiplier-cell-template.component';
import { PricePerUnitTemplateComponent } from './components/templates/price-per-unit-cell-template.component';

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
  declarations: [TakeoffToolbarComponent, DiscountMultiplierCellTemplateComponent, PricePerUnitTemplateComponent],
  exports: [TakeoffToolbarComponent, DiscountMultiplierCellTemplateComponent, PricePerUnitTemplateComponent]
})
export class HcuiEstimateTakeoffUiModule {}
