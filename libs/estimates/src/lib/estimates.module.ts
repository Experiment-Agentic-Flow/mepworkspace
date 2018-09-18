import { ToastModule } from './../../../toast/src/lib/toast.module';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';

import {
  initialState as estimatesInitialState,
  estimatesReducer
} from './+state/estimates.reducer';
import { EstimatesEffects } from './+state/estimates.effects';
import { EstimatesFacade } from './+state/estimates.facade';
import { EstimatesComponent } from './containers/estimates/estimates.component';
import { CreateComponent } from './components/create/create.component';
import { AuthgardService } from '@hcworkspace/authenticate';
import { EstimatesnavComponent } from './components/estimatesnav/estimatesnav.component';
import { DevExtremeModule } from 'devextreme-angular';
import { ViewComponent } from './components/view/view.component';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { NewestimateComponent } from './components/newestimate/newestimate.component';
export const estimatesRoutes: Route[] = [
  
     {path: '', component: EstimatesComponent, canActivate: [AuthgardService]},
     {path: 'view', component: ViewComponent, canActivate: [AuthgardService]},
    //  {path: 'create', component: CreateComponent, canActivate: [AuthgardService]},
    //  {path: 'job', component: JobComponent, canActivate: [AuthgardService]},
    //  {path: 'view', component: ViewComponent, canActivate: [AuthgardService]}
];



@NgModule({
  imports: [
    FormsModule,
    CommonModule,
    RouterModule,
    HttpClientModule,
    EffectsModule.forRoot([]),//without this, received console error: ngrx NullInjectorError: No provider for Actions!
    StoreModule.forFeature('estimates', estimatesReducer, {
      initialState: estimatesInitialState
    }),
    EffectsModule.forFeature([EstimatesEffects]),
    DevExtremeModule,
    ToastModule
  ],
  providers: [EstimatesFacade],// devnote: dependency injection to allow other libraires to consume it
  declarations: [EstimatesComponent, CreateComponent, EstimatesnavComponent, ViewComponent, NewestimateComponent]
})
export class EstimatesModule {}
