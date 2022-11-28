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
import { QuantityCellTemplateComponent } from './components/templates/quantity-cell-template.component';
import { FormsModule } from '@angular/forms';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { SourceCellTemplateComponent } from './components/templates/source-cell-template.component';
import { MeasureTypeCellTemplateComponent } from './components/templates/measure-type-cell-template.component';
import { SizeEditCellTemplateComponent } from './components/templates/size-edit-cell-template/size-edit-cell-template.component';
import { SizeCellTemplateComponent } from './components/templates/size-cell-template/size-cell-template.component';
import { TakeoffItemBasicDetailComponent } from './components/takeoff-item-basic-detail/takeoff-item-basic-detail.component';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { ReplaceSizeHeaderCellTemplateComponent } from './components/templates/replace-size-header-cell-template/replace-size-header-cell-template.component';
@NgModule({
  imports: [
    CommonModule,
    DxDataGridModule,
    DxToolbarModule,
    DxNumberBoxModule,
    RouterModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    AngularSvgIconModule,
    NgbTooltipModule,
    FormsModule,
    HcuiSharedLegacyUiModule,
    SharedUserInterfaceMepSliderPanelModule,
  ],
  declarations: [
    TakeoffToolbarComponent,
    DiscountMultiplierCellTemplateComponent,
    PriceLaborUnitCellTemplateComponent,
    QuantityCellTemplateComponent,
    SourceCellTemplateComponent,
    MeasureTypeCellTemplateComponent,
    SizeEditCellTemplateComponent,
    SizeCellTemplateComponent,
    TakeoffItemBasicDetailComponent,
    ReplaceSizeHeaderCellTemplateComponent,
  ],
  exports: [
    TakeoffToolbarComponent,
    DiscountMultiplierCellTemplateComponent,
    PriceLaborUnitCellTemplateComponent,
    QuantityCellTemplateComponent,
    SourceCellTemplateComponent,
    MeasureTypeCellTemplateComponent,
    TakeoffItemBasicDetailComponent,
  ],
})
export class HcuiTakeoffEstimateUiModule {
  public static forRoot(): ModuleWithProviders<HcuiTakeoffEstimateUiModule> {
    return {
      ngModule: HcuiTakeoffEstimateUiModule,
      providers: [
        {
          provide: WindowToken,
          useFactory: windowProvider,
        },
      ],
    };
  }
}
