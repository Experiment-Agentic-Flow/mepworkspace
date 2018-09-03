import { Route, RouterModule } from '@angular/router';
import { StoreModule } from '@ngrx/store';
import { NgModule } from '@angular/core';
//import { EstimateRoutingModule } from '@hcworkspace/estimate-routing';
import { CreateComponent } from './create/create.component';
import { DevExtremeModule } from 'devextreme-angular';
import { JobComponent } from './job/job.component';
import { AuthgardService } from '@hcworkspace/authenticate';
import { EstimatenavComponent } from './estimatenav.component';
import { EffectsModule } from '@ngrx/effects';
import { initialState as jobInitialState, jobsReducer } from './+state/jobs.reducer';
import { JobsEffects } from './+state/jobs.effects';
import { JobsFacade } from './+state/jobs.facade';
import { ViewComponent } from './view/view.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

// export const estimateRoutes: Routes = [
//   {
//     path: '', component: EstimatenavComponent, children: [
//       {path: 'create', component: CreateComponent,  canActivate: [AuthgardService]},
//       {path: 'job', component: JobComponent,  canActivate: [AuthgardService]},
//       {path: 'view', component: ViewComponent}
//     //   {path: 'book-number', component: BookNumberComponent},
//     //   {path: 'cd-number', component: CdNumberComponent},
//     //   {path: 'dvd-number', component: DvdNumberComponent},
//     ]
//   },
// ];

export const estimateRoutes: Route[] = [
  
    //path: '', component: EstimatenavComponent, children: [
    //  {path: 'create', component: CreateComponent,  canActivate: [AuthgardService]},
    //  {path: 'job', component: JobComponent,  canActivate: [AuthgardService]},
    //  {path: 'view', component: ViewComponent}
       {path: '', component: EstimatenavComponent, canActivate: [AuthgardService]},
       {path: 'create', component: CreateComponent, canActivate: [AuthgardService]},
       {path: 'job', component: JobComponent, canActivate: [AuthgardService]},
       {path: 'view', component: ViewComponent, canActivate: [AuthgardService]}
];
@NgModule({
  imports: [
    FormsModule,
   // ReactiveFormsModule,
    CommonModule,
   RouterModule,
   StoreModule.forFeature('jobs', jobsReducer, { initialState: jobInitialState }),
   EffectsModule.forRoot([]),//without this, received console error: ngrx NullInjectorError: No provider for Actions!
   EffectsModule.forFeature([JobsEffects]),DevExtremeModule ],
  declarations: [EstimatenavComponent, CreateComponent, JobComponent, ViewComponent], 
  exports: [EstimatenavComponent, CreateComponent, JobComponent, ViewComponent], providers: [JobsFacade]
})
export class EstimateModule {}
