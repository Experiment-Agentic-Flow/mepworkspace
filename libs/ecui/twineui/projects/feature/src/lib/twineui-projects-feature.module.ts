import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
//import { MepAuthGuard } from '@hcworkspace/ecui/mepauthenticate';
//import { LicenseGuard, CustomerGuard } from '@hcworkspace/ecui/meplicense';
//import { TwineFeatureGuard } from '@hcworkspace/ecui/twine-persist';
import { ProjectsComponent } from './containers/projects/projects.component';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { CreateProjectComponent } from './components/create-project/create-project.component';
import { MatIconModule } from '@angular/material/icon';
import { WjInputModule } from '@grapecity/wijmo.angular2.input';
import { FormsModule } from '@angular/forms';
import { ProjectComponent } from './components/project/project.component';
import { ProjectSettingsComponent } from './components/project/project-settings/project-settings/project-settings.component';
import { ProjectMemberComponent } from './components/project/project-settings/project-member/project-member.component';
import { estimatingRoutes } from '@hcworkspace/ecui/estimates/feature';
import { InvitePersonsComponent } from './components/create-project/InvitePersonsComponent';
import { SearchPersonComponent } from './components/create-project/SearchPersonComponent';
import { ProjectsAdminComponent } from './components/admin/projects-admin.component';

import { UtilsCommonModule, ModalUrlService } from '@hcworkspace/ecui/utils-common';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { MepAuthenticateGuard } from '@hcworkspace/shared/mep-authenticate/data-access';

const authGuards: any[] = [MepAuthenticateGuard/*, AccessGuard, TwineFeatureGuard*/];

export const projectsRoutes: Route[] = [
  { path: '', component: ProjectsComponent, canActivate: [...authGuards] },
  { path: 'create', component: CreateProjectComponent, canActivate: [...authGuards] },
  { path: 'admin', component: ProjectsAdminComponent, canActivate: [...authGuards] },
  { path: ':projectId', component: ProjectComponent, canActivate: [...authGuards] },
  { path: ':projectId/estimates', children: [...estimatingRoutes], canActivate: [...authGuards] }
];

@NgModule({
  imports: [
    CommonModule, RouterModule, FormsModule, UiCommonModule, UtilsCommonModule, MatIconModule, TranslocoModule,
    TranslocoLocaleModule.init(), WjInputModule
  ],
  declarations: [
    ProjectsComponent, CreateProjectComponent, ProjectComponent, ProjectSettingsComponent,
    InvitePersonsComponent, SearchPersonComponent, ProjectMemberComponent, ProjectsAdminComponent
  ]
})
export class TwineuiProjectsFeatureModule {
  constructor(modalUrlService: ModalUrlService) {
    modalUrlService.register(["projects/create"]);
  }
}
