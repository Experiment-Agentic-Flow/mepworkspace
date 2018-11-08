
import { NgModule, ModuleWithProviders } from '@angular/core';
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
import { EstimatesConfig } from './config/models/EstimatesConfig';
import { EstimatesConfigService } from './config/services/estimates-config.service';
import { EditComponent } from './components/edit/edit.component';
import {StartsWithPipe} from '././components/view/customstart.pipes';
export const estimatesRoutes: Route[] = [
  
     {path: '', component: EstimatesComponent, canActivate: [AuthguardService]},
     {path: 'view', component: ViewComponent, canActivate: [AuthguardService]},
     {path: 'edit', component: EditComponent, canActivate: [AuthguardService]}
];



@NgModule({
  imports: [
    FormsModule,
    CommonModule,
    RouterModule,
    HttpClientModule,
    AngularFontAwesomeModule,
    DevExtremeModule,
    ToastModule
  ],
  declarations: [EstimatesComponent, CreateComponent, EstimatesnavComponent, ViewComponent, NewestimateComponent, EditComponent, StartsWithPipe]
})
export class EstimatesModule {
  public static forRoot(config: EstimatesConfig): ModuleWithProviders {
    return {
      ngModule: EstimatesModule,
      providers: [{
          provide: EstimatesConfigService,
          useValue: config
        }
      ]
    }
  }

}
