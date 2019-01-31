import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { AuthguardService } from '@hcworkspace/authenticate';
import { AdminpicklistComponent } from './containers/adminpicklist/adminpicklist.component';
import { DevExtremeModule } from 'devextreme-angular';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';
import { PicklistComponent } from './components/picklist/picklist.component';
import { PicklistUpdateComponent } from './components/picklist-update/picklist-update.component';
import { SystemComponent } from './components/system/system.component';
import { ShareModule } from '@hcworkspace/share';
import { PicklistPartComponent } from './components/picklist-part/picklist-part.component';

export const adminpicklistRoutes: Route[] = [
  { path: '', component: AdminpicklistComponent, canActivate: [AuthguardService] }
];

@NgModule({
  imports: [CommonModule,
    RouterModule,
    DevExtremeModule,
    NgSelectModule, FormsModule, ShareModule
  ],
  declarations: [AdminpicklistComponent, PicklistComponent, PicklistUpdateComponent, SystemComponent, PicklistPartComponent]
})

export class AdminpicklistModule {}
