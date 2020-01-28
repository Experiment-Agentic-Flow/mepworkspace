import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PicklistComponent } from './containers/picklist/picklist.component';
import { RouterModule, Route } from '@angular/router';
import { DxButtonModule, DxSelectBoxModule, DxValidatorModule, DxTextBoxModule, DxValidationSummaryModule,
  DxListModule, DxPopupModule, DxFormModule, DxDataGridModule, DxCheckBoxModule
} from 'devextreme-angular';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';
import { SystemhostlistComponent } from './components/systemhostlist/systemhostlist.component';
import { SystemhostComponent } from './components/systemhost/systemhost.component';
import { SystemselectorComponent } from './components/systemselector/systemselector.component';
import { SystemUpdateComponent } from './components/system-update/system-update.component';
import { PicklisteditComponent } from './components/picklistedit/picklistsedit.component';
import { PicklisteditjobitemComponent } from './components/picklisteditjobitem/picklisteditjobitem.component';
import { ShareModule } from '@hcworkspace/share';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import {
  PICKLISTS_FEATURE_KEY,
  initialPicklistState,
  picklistsReducer
} from '@hcworkspace/persist';
import { PicklistsEffects, PicklistsFacade } from '@hcworkspace/persist';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { MepAuthGuard } from '@hcworkspace/mepauthenticate';
import { TranslocoModule } from '@ngneat/transloco';
import { AssignScheduleComponent } from './components/assign-schedule/assign-schedule.component';
import { DragDropModule } from '@angular/cdk/drag-drop';

export const picklistRoutes: Route[] = [{ path: '', component: PicklistComponent, canActivate: [MepAuthGuard] }];

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    DxButtonModule, DxSelectBoxModule, DxValidatorModule, DxTextBoxModule, DxValidationSummaryModule,
    DxListModule, DxPopupModule, DxFormModule, DxDataGridModule, DxCheckBoxModule,
    UtilsCommonModule,
    NgSelectModule,
    FormsModule,
    ShareModule,
    StoreModule.forFeature(PICKLISTS_FEATURE_KEY, picklistsReducer, { initialState: initialPicklistState }),
    EffectsModule.forFeature([PicklistsEffects]),
    TranslocoModule,
    DragDropModule
  ],
  declarations: [PicklistComponent, SystemhostComponent, SystemhostlistComponent, SystemselectorComponent, SystemUpdateComponent, PicklisteditComponent, PicklisteditjobitemComponent, AssignScheduleComponent],
  providers: [PicklistsFacade]  ,
  exports: [AssignScheduleComponent]
})
export class PicklistModule {}
