import { SettingComponent } from './containers/setting/setting.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { AuthguardService } from '@hcworkspace/authenticate';
import { FormsModule } from '@angular/forms';
import { ToastModule } from '@hcworkspace/toast';
import { DevExtremeModule } from 'devextreme-angular';
import { SystemComponent } from './components/system/system.component';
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
    declarations: [SettingComponent, SystemComponent]
})
export class SettingsModule {}
