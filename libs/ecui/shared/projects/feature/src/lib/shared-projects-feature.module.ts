import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { ProjectsComponent } from './containers/projects/projects.component';
import { TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { CreateProjectComponent } from './components/create-project/create-project.component';
import { WjInputModule } from '@mescius/wijmo.angular2.input';
import { FormsModule } from '@angular/forms';
import { ProjectComponent } from './components/project/project.component';
import { ProjectSettingsComponent } from './components/project/project-settings/project-settings/project-settings.component';
import { ProjectMemberComponent } from './components/project/project-settings/project-member/project-member.component';
import { estimatingRoutes } from '@hcworkspace/ecui/shared/estimates/feature';
import { InvitePersonsComponent } from './components/create-project/InvitePersonsComponent';
import { SearchPersonComponent } from './components/create-project/SearchPersonComponent';
import { UtilsCommonModule, ModalUrlService } from '@hcworkspace/ecui/utils-common';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { canActivateWithValidAuthentication } from '@hcworkspace/shared-platform-mep-authenticate-feature';

const authGuards: any[] = [canActivateWithValidAuthentication];

export const projectsRoutes: Route[] = [
  { path: '', component: ProjectsComponent, canActivate: [...authGuards] },
  {
    path: 'create',
    component: CreateProjectComponent,
    canActivate: [...authGuards],
    data: {
      isSidebarShown: false,
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: true,
        isGainsightHidden: false,
        isUserSettingsHidden: false,
      },
    },
  },
  { path: ':projectId', component: ProjectComponent, canActivate: [...authGuards] },
  {
    path: ':projectId/estimates',
    children: [...estimatingRoutes],
    canActivate: [...authGuards],
    data: { isSidebarShown: false },
  },
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    UiCommonModule,
    UtilsCommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    WjInputModule,
  ],
  declarations: [
    ProjectsComponent,
    CreateProjectComponent,
    ProjectComponent,
    ProjectSettingsComponent,
    InvitePersonsComponent,
    SearchPersonComponent,
    ProjectMemberComponent,
  ],
})
export class SharedProjectsFeatureModule {
  constructor(modalUrlService: ModalUrlService) {
    modalUrlService.register(['projects/create']);
  }
}
