import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { TranslocoModule } from '@jsverse/transloco';
import { RouterModule } from '@angular/router';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { TakeoffToolbarComponent } from './components/takeoff-toolbar/takeoff-toolbar.component';
import { DxDataGridModule, DxNumberBoxModule, DxToolbarModule } from 'devextreme-angular';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import { DiscountMultiplierCellTemplateComponent } from './components/templates/discount-multiplier-cell-template.component';
import { windowProvider, WindowToken } from './window';
import { FormsModule } from '@angular/forms';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { MeasureTypeCellTemplateComponent } from './components/templates/measure-type-cell-template.component';
import { SizeEditCellTemplateComponent } from './components/templates/size-edit-cell-template/size-edit-cell-template.component';
import { SizeCellTemplateComponent } from './components/templates/size-cell-template/size-cell-template.component';
import { TakeoffItemBasicDetailComponent } from './components/takeoff-item-basic-detail/takeoff-item-basic-detail.component';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { ReplaceSizeHeaderCellTemplateComponent } from './components/templates/replace-size-header-cell-template/replace-size-header-cell-template.component';
import { SvgCustomLoader } from '@hcworkspace/shared/utilities/svg-loader';
import { SummaryDiscountMultiplierCellTemplateComponent } from './components/templates/summary-discount-multiplier-cell-template.component';
import { SummaryNotficationCellTemplateComponent } from './components/templates/summary-notification-cell-template.component';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';

@NgModule({
  imports: [
    CommonModule,
    DxDataGridModule,
    DxToolbarModule,
    DxNumberBoxModule,
    RouterModule,
    TranslocoModule,
    TranslocoLocaleModule,
    AngularSvgIconModule.forRoot({
      loader: {
        provide: SvgLoader,
        useClass: SvgCustomLoader,
        deps: [HttpClient],
      },
    }),
    FormsModule,
    HcuiSharedLegacyUiModule,
    SharedUserInterfaceMepSliderPanelModule,
    SharedUserInterfaceMepGridModule
  ],
  declarations: [
    TakeoffToolbarComponent,
    DiscountMultiplierCellTemplateComponent,
    MeasureTypeCellTemplateComponent,
    SizeEditCellTemplateComponent,
    SizeCellTemplateComponent,
    TakeoffItemBasicDetailComponent,
    ReplaceSizeHeaderCellTemplateComponent,
    SummaryDiscountMultiplierCellTemplateComponent,
    SummaryNotficationCellTemplateComponent,
  ],
  exports: [
    TakeoffToolbarComponent,
    DiscountMultiplierCellTemplateComponent,
    MeasureTypeCellTemplateComponent,
    TakeoffItemBasicDetailComponent,
    SummaryDiscountMultiplierCellTemplateComponent,
    SummaryNotficationCellTemplateComponent,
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
