
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { AngularFontAwesomeModule } from 'angular-font-awesome';
import { EstimatesComponent } from './containers/estimates/estimates.component';
import { CreateComponent } from './components/create/create.component';
import { AuthguardService } from '@hcworkspace/authenticate';
import { EstimatesnavComponent } from './components/estimatesnav/estimatesnav.component';
import { DevExtremeModule } from 'devextreme-angular';
import { ViewComponent } from './components/view/view.component';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { ToastModule } from '@hcworkspace/toast';
import { NewestimateComponent } from './components/newestimate/newestimate.component';
import { EditComponent } from './components/edit/edit.component';
import { StartsWithPipe, ContainsPipe } from './components/view/list-filters.pipe';
import { StoreModule } from '@ngrx/store';
import { estimatesReducer, initialStateEst, EstimatesEffects } from '@hcworkspace/persist';
import { EffectsModule } from '@ngrx/effects';
import { EstimateNameComponent } from './components/estimate-name/estimate-name.component';
export const estimatesRoutes: Route[] = [ 
  {path: '', component: EstimatesComponent, canActivate: [AuthguardService]},
  {path: 'edit', component: EditComponent, canActivate: [AuthguardService]}
];

@NgModule({
  imports: [
    FormsModule,
    CommonModule,
    RouterModule,
    HttpClientModule,
    AngularFontAwesomeModule,
    StoreModule.forFeature('estimates', estimatesReducer, {
      initialState: initialStateEst
    }),
    EffectsModule.forFeature([EstimatesEffects]),

    DevExtremeModule,
    ToastModule
  ],
  declarations: [
    EstimatesComponent, CreateComponent, EstimatesnavComponent, 
    ViewComponent, NewestimateComponent, EditComponent, StartsWithPipe, ContainsPipe, 
    EstimateNameComponent
  ]
})
export class EstimatesModule {  }
