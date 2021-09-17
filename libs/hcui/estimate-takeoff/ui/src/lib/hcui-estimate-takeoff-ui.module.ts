import { HcuiWbsFeatureModule } from './../../../../wbs/feature/src/lib/hcui-wbs-feature.module';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoModule } from '@ngneat/transloco';
import { RouterModule } from '@angular/router';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TakeoffToolbarComponent } from './components/takeoff-toolbar/takeoff-toolbar.component';
import { DxDataGridModule, DxNumberBoxModule, DxToolbarModule } from 'devextreme-angular';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { DiscountMultiplierCellTemplateComponent } from './components/templates/discount-multiplier-cell-template.component';
import { PriceLaborUnitCellTemplateComponent } from './components/templates/price-labor-unit-cell-template.component';
import { windowProvider, WindowToken } from './window';
import { WorkBreakdownCellTemplateComponent } from './components/templates/work-breakdown-cell-template.component';
import { QuantityCellTemplateComponent } from './components/templates/quantity-cell-template.component';
import { FormsModule } from '@angular/forms';
import { HcuiSharedUiModule } from '@hcworkspace/hcui/shared/ui';
import { WorkBreakdownEditCellTemplateComponent } from './components/templates/work-breakdown-edit-cell-template.component';
import { SourceCellTemplateComponent } from './components/templates/source-cell-template.component';
import { SizeEditCellTemplateComponent } from './components/templates/size-edit-cell-template/size-edit-cell-template.component';
import { SizeCellTemplateComponent } from './components/templates/size-cell-template/size-cell-template.component';
import { TakeoffItemBasicDetailComponent } from './components/takeoff-item-basic-detail/takeoff-item-basic-detail.component';
import { WbsExtendedEditCellTemplateComponent } from './components/templates/wbs-extended-edit-cell-template/wbs-extended-edit-cell-template.component';
import { WbsExtendedCellTemplateComponent } from './components/templates/wbs-extended-cell-template/wbs-extended-cell-template.component';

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
    AngularSvgIconModule,
    NgbTooltipModule,
    FormsModule,
    HcuiSharedUiModule,
    HcuiWbsFeatureModule // TODO?
  ],
  declarations: [
    TakeoffToolbarComponent,
    DiscountMultiplierCellTemplateComponent,
    PriceLaborUnitCellTemplateComponent,
    WorkBreakdownCellTemplateComponent,
    WorkBreakdownEditCellTemplateComponent,
    QuantityCellTemplateComponent,
    SourceCellTemplateComponent,
    SizeEditCellTemplateComponent,
    SizeCellTemplateComponent,
    TakeoffItemBasicDetailComponent,
    WbsExtendedCellTemplateComponent,
    WbsExtendedEditCellTemplateComponent
  ],
  exports: [
    TakeoffToolbarComponent,
    DiscountMultiplierCellTemplateComponent,
    PriceLaborUnitCellTemplateComponent,
    WorkBreakdownCellTemplateComponent,
    WorkBreakdownEditCellTemplateComponent,
    QuantityCellTemplateComponent,
    SourceCellTemplateComponent,
    TakeoffItemBasicDetailComponent
  ],
})
export class HcuiEstimateTakeoffUiModule {
  public static forRoot(): ModuleWithProviders<HcuiEstimateTakeoffUiModule> {
    return {
      ngModule: HcuiEstimateTakeoffUiModule,
      providers: [
        {
          provide: WindowToken,
          useFactory: windowProvider,
        },
      ],
    };
  }
}
