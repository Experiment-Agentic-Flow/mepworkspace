import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PicklistComponent } from './containers/picklist/picklist.component';
import { AuthguardService } from '@hcworkspace/authenticate';
import { RouterModule, Route } from '@angular/router';
import { DevExtremeModule } from 'devextreme-angular';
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


export const picklistRoutes: Route[] = [{ path: '', component: PicklistComponent, canActivate: [AuthguardService] }];

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    DevExtremeModule,
    NgSelectModule,
    FormsModule,
    ShareModule,
    StoreModule.forFeature(PICKLISTS_FEATURE_KEY, picklistsReducer, { initialState: initialPicklistState }),
    EffectsModule.forFeature([PicklistsEffects])
  ],
  declarations: [PicklistComponent, SystemhostComponent, SystemhostlistComponent, SystemselectorComponent, SystemUpdateComponent, PicklisteditComponent, PicklisteditjobitemComponent],
  providers: [PicklistsFacade]  
})
export class PicklistModule {}
