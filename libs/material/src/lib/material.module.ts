import { NgSelectModule } from '@ng-select/ng-select'
import { RestSystemService } from './services/rest-system.service';
import { RestConfigureService } from './services/rest-configure.service';
import { EstimatesConfig } from './config/models/EstimatesConfig';
import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { MaterialComponent } from './containers/material/material.component';
import { AuthguardService } from '@hcworkspace/authenticate';
import { DevExtremeModule } from 'devextreme-angular';
import { SystemComponent } from './components/system/system.component';
import { SystemselectorComponent } from './components/systemselector/systemselector.component';
import { ColorselectorComponent } from './components/colorselector/colorselector.component';
import { CompletesystemmaterialComponent } from './components/completesystemmaterial/completesystemmaterial.component';
import { SystemhostComponent } from './components/systemhost/systemhost.component';
import { SystemhostlistComponent } from './components/systemhostlist/systemhostlist.component';
import { SystemUpdateComponent } from './components/system-update/system-update.component';
import { FormsModule } from '@angular/forms';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { initialState as configureInitialState, configureReducer } from './+state/configure.reducer';
import { ConfigureEffects } from './+state/configure.effects';
import { ConfigureFacade } from './+state/configure.facade';
export const materialRoutes: Route[] = [
  { path: '', component: MaterialComponent, canActivate: [AuthguardService] }
];
@NgModule({
  imports: [CommonModule, 
    RouterModule, 
    DevExtremeModule, 
    NgSelectModule, FormsModule, 
    StoreModule.forFeature('configure', configureReducer, 
    { initialState: configureInitialState }), 
    EffectsModule.forFeature([ConfigureEffects])],
  declarations: [MaterialComponent, SystemComponent, SystemhostlistComponent, SystemselectorComponent, ColorselectorComponent, CompletesystemmaterialComponent, SystemhostComponent, SystemUpdateComponent],
  providers: [ConfigureFacade]
})

export class MaterialModule  {
  public static forRoot(config: EstimatesConfig): ModuleWithProviders {
    return {
      ngModule: MaterialModule,
      providers: [
        RestSystemService, RestConfigureService, {
          provide: EstimatesConfig,
          useValue: config
        }
      ]
    }
  }

}

