import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import {
  DxFileUploaderModule,
  DxLoadIndicatorModule,
  DxTemplateModule,
  DxPopupModule,
  DxScrollViewModule,
  DxListModule,
  DxSelectBoxModule,
  DxButtonModule,
  DxTextBoxModule,
  DxTooltipModule,
  DxCheckBoxModule,
  DxContextMenuModule,
} from 'devextreme-angular';
import { NgSelectModule } from '@ng-select/ng-select';
import { DrawingScaleComponent } from './components/drawing-scale/drawing-scale.component';
import { DrawingRotationComponent } from './components/drawing-rotation/drawing-rotation.component';
import { FormsModule } from '@angular/forms';
import { FileUploadServerlessComponent } from './components/file-upload-serverless/file-upload-serverless.component';
import { DrawingListActionsComponent } from './components/drawing-list-actions/drawing-list-actions.component';
import { overrideTranslations, scopeLoader, scopeName } from './transloco.scope';
import { DrawingListComponent } from './components/drawing-list/drawing-list.component';
import { DrawingListItemComponent } from './components/drawing-list-item/drawing-list-item.component';
import { UniqueDrawingNameValidatorDirective } from './components/drawing-list-item/unique-drawing-name.directive';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { DrawingTabComponent } from './components/drawing-tab/drawing-tab.component';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { DrawingGridComponent } from './components/drawing-grid/drawing-grid.component';
import { DxDataGridModule } from 'devextreme-angular';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepAutoSelectModule } from '@hcworkspace/shared/user-interface/mep-auto-select';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { SharedDrawingsUiModule } from '@hcworkspace/shared/estimating/drawings/ui';
import { DrawingSelectComponent } from './components/drawing-select/drawing-select.component';
import { DrawingSelectionComponent } from './components/drawing-selection/drawing-selection.component';
import { DrawingComponent } from './containers/drawing/drawing.component';
import { Route, RouterModule } from '@angular/router';
import { MepAuthenticateGuard } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { TakeoffOptionsComponent } from './components/takeoff-options/takeoff-options.component';
import { ManageDrawingsComponent } from './components/manage-drawings/manage-drawings.component';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { FeatureToggleModule } from 'ngx-feature-toggle';

export const drawingRoutes: Route[] = [{ path: '', component: DrawingComponent, canActivate: [MepAuthenticateGuard] }];
@NgModule({
  imports: [
    RouterModule,
    FeatureToggleModule,
    HcuiSharedLegacyUiModule,
    CommonModule,
    TranslocoModule,
    FormsModule,
    DxLoadIndicatorModule,
    DxTemplateModule,
    DxPopupModule,
    DxScrollViewModule,
    DxListModule,
    DxSelectBoxModule,
    DxButtonModule,
    DxTextBoxModule,
    DxTooltipModule,
    NgbTooltipModule,
    DxFileUploaderModule,
    DxCheckBoxModule,
    NgSelectModule,
    SharedLegacyUtilsCommonModule,
    DxDataGridModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepToolbarModule,
    SharedUserInterfaceMepAutoSelectModule,
    SharedDrawingsUiModule,
    SharedLegacyUiModule,
    DxContextMenuModule,
  ],
  declarations: [
    DrawingScaleComponent,
    DrawingRotationComponent,
    DrawingListActionsComponent,
    UniqueDrawingNameValidatorDirective,
    DrawingListComponent,
    DrawingListItemComponent,
    DrawingTabComponent,
    FileUploadServerlessComponent,
    DrawingGridComponent,
    DrawingSelectComponent,
    DrawingSelectionComponent,
    DrawingComponent,
    ManageDrawingsComponent,
    TakeoffOptionsComponent,
  ],
  exports: [
    DrawingScaleComponent,
    DrawingRotationComponent,
    DrawingListActionsComponent,
    UniqueDrawingNameValidatorDirective,
    DrawingListComponent,
    DrawingTabComponent,
    FileUploadServerlessComponent,
    DrawingGridComponent,
    DrawingSelectComponent,
    DrawingSelectionComponent,
    DrawingComponent,
    ManageDrawingsComponent,
    TakeoffOptionsComponent,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: scopeName,
        loader: scopeLoader,
      },
      multi: true,
    },
  ],
})
export class SharedDrawingsFeatureModule {
  static overrideTranslations(translation: any) {
    overrideTranslations(translation);
  }
}
