import { SettingComponent } from './containers/setting/setting.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { AuthguardService } from '@hcworkspace/authenticate';
import { FormsModule } from '@angular/forms';
import { ToastModule } from '@hcworkspace/toast';
import { DevExtremeModule } from 'devextreme-angular';
import { SettingtabsComponent } from './components/settingtabs/settingtabs.component';
import { SystemComponent } from './components/system/system.component';
import { MaterialComponent } from './components/material/material.component';
export const settingsRoutes: Route[] = [
  
  {path: '', component: SettingComponent, canActivate: [AuthguardService]},
 // {path: 'view', component: ViewComponent, canActivate: [AuthguardService]},
 // {path: 'edit', component: EditComponent, canActivate: [AuthguardService]}
];
@NgModule({
  imports: [CommonModule,   
    FormsModule,  
    RouterModule,   
    DevExtremeModule,
    ToastModule],
    declarations: [SettingComponent, SettingtabsComponent, SystemComponent, MaterialComponent]
})
export class SettingsModule {}
