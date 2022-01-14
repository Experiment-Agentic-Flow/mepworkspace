import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FlexLayoutModule } from '@angular/flex-layout';
import { Route, RouterModule } from '@angular/router';
import { MepAuthenticateGuard } from '@hcworkspace/shared/mep-authenticate/data-access';
import { ProjectsResolverService, SharedProjectsFeatureModule } from '@hcworkspace/shared/projects/feature';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { CardComponent } from './components/card/card.component';
import { ProjectDetailsComponent } from './components/project-details/project-details.component';
import { LandingPageComponent } from './containers/projects/landing-page/landing-page.component';
import { ProjectsComponent } from './containers/projects/list/projects.component';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { ProjectDistributorsGridComponent } from './components/project-distributors-grid/project-distributors-grid.component';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';

export const projectRoutes: Route[] = [
  {
    path: '',
    canActivate: [MepAuthenticateGuard],
    component: ProjectsComponent,
    resolve: { ProjectsResolverService },
  },
  {
    path: ':projectId',
    pathMatch: 'full',
    component: LandingPageComponent,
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
    SharedUserInterfaceMepGridModule,
  ],
  declarations: [
    ProjectsComponent,
    ProjectDetailsComponent,
    LandingPageComponent,
    ProjectDistributorsGridComponent,
    CardComponent,
  ],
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
