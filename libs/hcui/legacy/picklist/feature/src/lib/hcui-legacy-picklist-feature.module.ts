import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PicklistComponent } from './containers/picklist/picklist.component';
import { RouterModule, Route } from '@angular/router';
import {
  DxButtonModule,
  DxSelectBoxModule,
  DxValidatorModule,
  DxTextBoxModule,
  DxValidationSummaryModule,
  DxListModule,
  DxPopupModule,
  DxFormModule,
  DxDataGridModule,
  DxCheckBoxModule,
} from 'devextreme-angular';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';
import { SystemhostlistComponent } from './components/systemhostlist/systemhostlist.component';
import { SystemhostComponent } from './components/systemhost/systemhost.component';
import { SystemselectorComponent } from './components/systemselector/systemselector.component';
import { SystemUpdateComponent } from './components/system-update/system-update.component';
import { PicklisteditComponent } from './components/picklistedit/picklistsedit.component';
import { PicklisteditjobitemComponent } from './components/picklisteditjobitem/picklisteditjobitem.component';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoModule } from '@ngneat/transloco';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { MepAuthenticateGuard } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

export const picklistRoutes: Route[] = [
  { path: '', component: PicklistComponent, canActivate: [MepAuthenticateGuard] },
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    DxButtonModule,
    DxSelectBoxModule,
    DxValidatorModule,
    DxTextBoxModule,
    DxValidationSummaryModule,
    DxListModule,
    DxPopupModule,
    DxFormModule,
    DxDataGridModule,
    DxCheckBoxModule,
    SharedLegacyUtilsCommonModule,
    NgSelectModule,
    FormsModule,
    HcuiSharedLegacyUiModule,
    TranslocoModule,
    DragDropModule,
    SharedUserInterfaceMepGridModule,
    SharedLegacyUiModule,
    SharedUserInterfaceMepSpinnerModule,
  ],
  declarations: [
    PicklistComponent,
    SystemhostComponent,
    SystemhostlistComponent,
    SystemselectorComponent,
    SystemUpdateComponent,
    PicklisteditComponent,
    PicklisteditjobitemComponent,
  ],
  exports: [],
})
export class HcuiLegacyPicklistFeatureModule {}
