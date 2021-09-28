import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { Route, RouterModule } from '@angular/router';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoModule } from '@ngneat/transloco';
import { DxLoadIndicatorModule, DxTemplateModule, DxPopupModule, DxScrollViewModule, 
  DxFileUploaderModule, DxListModule, DxSelectBoxModule, DxButtonModule, DxTextBoxModule, DxTooltipModule, DxDataGridModule, DxSwitchModule } from 'devextreme-angular';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { ManageDrawingsComponent } from './components/manage-drawings/manage-drawings.component';
import { DrawingComponent } from './containers/drawing/drawing.component';
import { DrawingSelectComponent } from './components/drawing-select/drawing-select.component';

import { HcuiSharedUiModule } from '@hcworkspace/hcui/shared/ui';
import { MepAuthenticateGuard } from '@hcworkspace/shared/mep-authenticate/data-access';
import { SharedDrawingsFeatureModule } from '@hcworkspace/shared/drawings/feature';
import { TakeoffOptionsComponent } from './components/takeoff-options/takeoff-options.component';

export const drawingRoutes: Route[] = [
  { path: '', component: DrawingComponent, canActivate: [MepAuthenticateGuard] }
];
@NgModule({
  imports: [
    FeatureToggleModule,
    HcuiSharedUiModule,
    FormsModule,
    CommonModule,
    RouterModule,
    HttpClientModule,
    UtilsCommonModule,
    DxLoadIndicatorModule,
    DxTemplateModule,
    DxPopupModule,
    DxScrollViewModule,
    DxFileUploaderModule,
    DxListModule,
    DxSwitchModule,
    DxSelectBoxModule,
    DxButtonModule,
    DxTextBoxModule,
    DxTooltipModule,
    NgSelectModule,
    DxDataGridModule,
    TranslocoModule,
    SharedDrawingsFeatureModule
  ],
  declarations: [
    DrawingComponent,
    DrawingSelectComponent,
    ManageDrawingsComponent,
    TakeoffOptionsComponent
  ],
  exports: [
    DrawingSelectComponent,
  ]
  
})
export class HcuiDrawingsFeatureModule {}
