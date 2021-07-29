import { NgModule } from '@angular/core';
import { RouterModule, Route } from '@angular/router';
import { SettingsManagementComponent } from './containers/settings-management/settings-management.component';
import { SettingsResolverService } from './services/settings-resolver.service';

export const routes: Route[] = [
    {
        path: '', component: SettingsManagementComponent,
        resolve: {
            SettingsResolverService
        }
    }
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class SettingsRoutingModule { }