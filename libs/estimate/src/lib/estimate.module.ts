
import { NgModule } from '@angular/core';
//import { EstimateRoutingModule } from '@hcworkspace/estimate-routing';
import { CreateComponent } from './create/create.component';
import { DevExtremeModule } from 'devextreme-angular';
import { JobComponent } from './job/job.component';
import { AuthgardService } from '@hcworkspace/authenticate';
import { EstimatenavComponent } from './estimatenav.component';
import { Routes, RouterModule } from '@angular/router';

export const estimateRoutes: Routes = [
  {
    path: '', component: EstimatenavComponent, children: [
      {path: 'create', component: CreateComponent,  canActivate: [AuthgardService]},
      {path: 'job', component: JobComponent,  canActivate: [AuthgardService]},
    //   {path: 'book-number', component: BookNumberComponent},
    //   {path: 'cd-number', component: CdNumberComponent},
    //   {path: 'dvd-number', component: DvdNumberComponent},
    ]
  },
];
@NgModule({
  imports: [DevExtremeModule,
   RouterModule],
  declarations: [EstimatenavComponent, CreateComponent, JobComponent], 
  exports: [EstimatenavComponent, CreateComponent, JobComponent]
})
export class EstimateModule {}
