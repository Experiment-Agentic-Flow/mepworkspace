import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { MaterialComponent } from './containers/material/material.component';
import { AuthguardService } from '@hcworkspace/authenticate';
import { ToastModule } from '@hcworkspace/toast';
import { DevExtremeModule } from 'devextreme-angular';
import { SystemComponent } from './components/system/system.component';
import { SystemlistComponent } from './components/systemlist/systemlist.component';
import { SystemselectorComponent } from './components/systemselector/systemselector.component';
import { ColorselectorComponent } from './components/colorselector/colorselector.component';
import { CompletesystemmaterialComponent } from './components/completesystemmaterial/completesystemmaterial.component';
import { SystemhostComponent } from './components/systemhost/systemhost.component';

export const materialRoutes: Route[] = [   
  {path: '', component: MaterialComponent, canActivate: [AuthguardService]} 
];
@NgModule({
  imports: [CommonModule, RouterModule, DevExtremeModule],
  declarations: [MaterialComponent, SystemComponent, SystemlistComponent, SystemselectorComponent, ColorselectorComponent, CompletesystemmaterialComponent, SystemhostComponent]
})

export class MaterialModule {}
