
import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';

import {
  initialState as estimatesInitialState,
  estimatesReducer
} from './+state/estimates.reducer';
import { EstimatesEffects } from './+state/estimates.effects';
import { AngularFontAwesomeModule } from 'angular-font-awesome';
import { EstimatesFacade } from './+state/estimates.facade';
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
import {EstimatesConfig} from './config/models/EstimatesConfig';
import { EstimatesConfigService } from './config/services/estimates-config.service';
import { RestEstimateService } from './services/rest-estimate.service';
import { EditComponent } from './components/edit/edit.component';
export const estimatesRoutes: Route[] = [
  
     {path: '', component: EstimatesComponent, canActivate: [AuthguardService]},
     {path: 'view', component: ViewComponent, canActivate: [AuthguardService]},
     {path: 'edit', component: EditComponent, canActivate: [AuthguardService]},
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
    AngularFontAwesomeModule,
    EffectsModule.forRoot([]),//without this, received console error: ngrx NullInjectorError: No provider for Actions!
    StoreModule.forFeature('estimates', estimatesReducer, {
      initialState: estimatesInitialState
    }),
    EffectsModule.forFeature([EstimatesEffects]),
    DevExtremeModule,
    ToastModule
  ],
  providers: [EstimatesFacade],// devnote: dependency injection to allow other libraires to consume it
  declarations: [EstimatesComponent, CreateComponent, EstimatesnavComponent, ViewComponent, NewestimateComponent, EditComponent]
})
export class EstimatesModule {
  public static forRoot(config: EstimatesConfig): ModuleWithProviders {
    return {
      ngModule: EstimatesModule,
      providers: [
        RestEstimateService, {
          provide: EstimatesConfigService,
          useValue: config
        }
      ]
    }
  }

}
