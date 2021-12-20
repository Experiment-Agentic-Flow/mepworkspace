import { MepAuthenticateGuard } from '@hcworkspace/shared/mep-authenticate/data-access';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { LandingPageComponent } from './containers/projects/landing-page/landing-page.component';
import { SharedProjectsFeatureModule } from '@hcworkspace/shared/projects/feature';
import { NgModule } from '@angular/core';
import { ProjectsComponent } from './containers/projects/list/projects.component';
import { ProjectsDetailsComponent } from './components/projects-details/projects-details.component';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { Route, RouterModule } from '@angular/router';
import { CxuiMenuType } from '@hcworkspace/shared/navigation/model';
import { FlexLayoutModule } from '@angular/flex-layout';
import { CommonModule } from '@angular/common';

const projectRoutes: Route[] = [
  {
    path: '',
    canActivate: [MepAuthenticateGuard],
    component: ProjectsComponent,
    data: {
      menuType: CxuiMenuType.Home,
      menuItemIds: ['menuProjects'],
    },
  },
  {
    path: ':projectId',
    pathMatch: 'full',
    component: LandingPageComponent,
    data: {
      menuType: CxuiMenuType.Home,
      menuItemIds: ['menuProjects'],
    },
  },
];
@NgModule({
  imports: [
    CommonModule,
    SharedProjectsFeatureModule,
    TranslocoModule,
    FlexLayoutModule,
    TranslocoLocaleModule.init(),
    RouterModule.forChild(projectRoutes),
  ],
  declarations: [ProjectsComponent, ProjectsDetailsComponent, LandingPageComponent],
  exports: [],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})
export class CxuiProcurementProjectsFeatureModule {}
