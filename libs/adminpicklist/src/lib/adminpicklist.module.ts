import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { AuthguardService } from '@hcworkspace/authenticate';
import { AdminpicklistComponent } from './containers/adminpicklist/adminpicklist.component';
import { DevExtremeModule } from 'devextreme-angular';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';

export const adminpicklistRoutes: Route[] = [
  { path: '', component: AdminpicklistComponent, canActivate: [AuthguardService] }
];

@NgModule({
  imports: [CommonModule,
    RouterModule,
    DevExtremeModule,
    NgSelectModule, FormsModule 
  ],
  declarations: [AdminpicklistComponent]
})

export class AdminpicklistModule {}
