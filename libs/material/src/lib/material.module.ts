import { NgSelectModule } from '@ng-select/ng-select'
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { MaterialComponent } from './containers/material/material.component';
import { AuthguardService } from '@hcworkspace/authenticate';
import { DevExtremeModule } from 'devextreme-angular';
import { SystemselectorComponent } from './components/systemselector/systemselector.component';
import { ColorselectorComponent } from './components/colorselector/colorselector.component';
import { CompletesystemmaterialComponent } from './components/completesystemmaterial/completesystemmaterial.component';
import { SystemhostComponent } from './components/systemhost/systemhost.component';
import { SystemhostlistComponent } from './components/systemhostlist/systemhostlist.component';
import { SystemUpdateComponent } from './components/system-update/system-update.component';
import { FormsModule } from '@angular/forms';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { configureReducer, ConfigureEffects, configureMaterialInitialState } from '@hcworkspace/persist';
import { MaterialinstallComponent } from './components/materialinstall/materialinstall.component';
 
export const materialRoutes: Route[] = [
  { path: '', component: MaterialComponent, canActivate: [AuthguardService] }
];
@NgModule({
  imports: [CommonModule, 
    RouterModule, 
    StoreModule.forFeature('configurematerial', configureReducer,
    { initialState: configureMaterialInitialState }),
    EffectsModule.forFeature([ConfigureEffects]),
    DevExtremeModule, 
    NgSelectModule, FormsModule],   
  declarations: [MaterialComponent, SystemhostlistComponent, SystemselectorComponent, ColorselectorComponent, CompletesystemmaterialComponent, SystemhostComponent, SystemUpdateComponent, MaterialinstallComponent],
   exports: [ColorselectorComponent, SystemUpdateComponent, CompletesystemmaterialComponent, MaterialinstallComponent]
})

export class MaterialModule  {}

