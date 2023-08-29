import { ScrollingModule } from '@angular/cdk/scrolling';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Route, RouterModule } from '@angular/router';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { MepAuthenticateGuard } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SharedDrawingsUiModule } from '@hcworkspace/shared/estimating/drawings/ui';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { SharedUserInterfaceAutoSelectModule } from '@hcworkspace/shared/user-interface/auto-select';
import { SharedUserInterfaceDirectivesModule } from '@hcworkspace/shared/user-interface/directives';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { SvgCustomLoader } from '@hcworkspace/shared/utilities/svg-loader';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import {
  DxButtonModule,
  DxCheckBoxModule,
  DxContextMenuModule,
  DxDataGridModule,
  DxDropDownBoxModule,
  DxFileUploaderModule,
  DxListModule,
  DxLoadIndicatorModule,
  DxPopupModule,
  DxScrollViewModule,
  DxSelectBoxModule,
  DxTemplateModule,
  DxTextBoxModule,
  DxTooltipModule,
  DxTreeViewModule,
} from 'devextreme-angular';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { AddDrawingsComponent } from './components/add-drawings/add-drawings.component';
import { ConnectDrawingsDropdownFoldersComponent } from './components/connect-drawings-folder-dropdown/connect-drawings-folders-dropdown.component';
import { DrawingGridComponent } from './components/drawing-grid/drawing-grid.component';
import { DrawingRotationComponent } from './components/drawing-rotation/drawing-rotation.component';
import { DrawingSelectionComponent } from './components/drawing-selection/drawing-selection.component';
import { DrawingTabComponent } from './components/drawing-tab/drawing-tab.component';
import { DropdownUtilitiesService } from './components/drawing-tab/dropdown-utilities.service';
import { DrawingFolderOptionsComponent } from './components/drawings-folder-options/drawings-folder-options.component';
import { FoldersTreeViewComponent } from './components/folders-tree-view/folders-tree-view.component';
import { TakeoffOptionsComponent } from './components/takeoff-options/takeoff-options.component';
import { DrawingComponent } from './containers/drawing/drawing.component';
import { overrideTranslations, scopeLoader, scopeName } from './transloco.scope';
import { SharedUserInterfaceMepInfographicModule } from '@hcworkspace/shared/user-interface/mep-infographic';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

export const drawingRoutes: Route[] = [{ path: '', component: DrawingComponent, canActivate: [MepAuthenticateGuard] }];
@NgModule({
  imports: [
    RouterModule,
    FeatureToggleModule,
    HcuiSharedLegacyUiModule,
    CommonModule,
    TranslocoModule,
    FormsModule,
    ScrollingModule,
    DxButtonModule,
    DxCheckBoxModule,
    DxContextMenuModule,
    DxDataGridModule,
    DxDropDownBoxModule,
    DxFileUploaderModule,
    DxListModule,
    DxLoadIndicatorModule,
    DxPopupModule,
    DxScrollViewModule,
    DxSelectBoxModule,
    DxTemplateModule,
    DxTextBoxModule,
    DxTooltipModule,
    DxTreeViewModule,
    NgbTooltipModule,
    NgSelectModule,
    SharedDrawingsUiModule,
    SharedLegacyUiModule,
    SharedLegacyUtilsCommonModule,
    SharedUserInterfaceAutoSelectModule,
    SharedUserInterfaceDirectivesModule,
    SharedUserInterfaceMepDialogModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepToolbarModule,
    SharedUserInterfaceMepInfographicModule,
    AngularSvgIconModule.forRoot({
      loader: {
        provide: SvgLoader,
        useClass: SvgCustomLoader,
        deps: [HttpClient],
      },
    }),
    SharedUserInterfaceMepSpinnerModule,
  ],
  declarations: [
    DrawingRotationComponent,
    DrawingTabComponent,
    DrawingGridComponent,
    DrawingSelectionComponent,
    DrawingComponent,
    TakeoffOptionsComponent,
    AddDrawingsComponent,
    FoldersTreeViewComponent,
    ConnectDrawingsDropdownFoldersComponent,
    DrawingFolderOptionsComponent,
  ],
  exports: [
    DrawingRotationComponent,
    DrawingTabComponent,
    DrawingGridComponent,
    DrawingSelectionComponent,
    DrawingComponent,
    TakeoffOptionsComponent,
    AddDrawingsComponent,
    FoldersTreeViewComponent,
    ConnectDrawingsDropdownFoldersComponent,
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
    DropdownUtilitiesService,
  ],
})
export class SharedDrawingsFeatureModule {
  static overrideTranslations(translation: any) {
    overrideTranslations(translation);
  }
}
