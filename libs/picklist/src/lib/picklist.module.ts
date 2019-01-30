import { ColorselectorComponent } from '@hcworkspace/material';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PicklistComponent } from './containers/picklist/picklist.component';
import { AuthguardService } from '@hcworkspace/authenticate';
import { RouterModule, Route } from '@angular/router';
import { DevExtremeModule } from 'devextreme-angular';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';

export const picklistRoutes: Route[] = [
  { path: '', component: PicklistComponent, canActivate: [AuthguardService] }
];


@NgModule({
  imports: [CommonModule, RouterModule, DevExtremeModule,  NgSelectModule, FormsModule],
  declarations: [PicklistComponent]//,  
 // exports: [ColorselectorComponent]
})
 
export class PicklistModule {}

