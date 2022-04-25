import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FlexLayoutModule } from '@angular/flex-layout';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Route, RouterModule } from '@angular/router';
import { SharedContentDistributorPricingStatusModule } from '@hcworkspace/shared/content/distributor/pricing/feature';
import { MepAuthenticateGuard } from '@hcworkspace/shared/mep-authenticate/data-access';
import { SharedProjectsFeatureModule } from '@hcworkspace/shared/projects/feature';
import { SharedUiModule } from '@hcworkspace/shared/ui';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxTooltipModule } from 'devextreme-angular';

import { BomGridComponent } from './components/bom-grid/bom-grid.component';
import { BomItemIdGroupingTemplateComponent } from './components/bom-grid/templates/bom-itemId-grouping-template.component';
import { BomListGridComponent } from './components/bom-list-grid/bom-list-grid.component';
import { CardComponent } from './components/card/card.component';
import { ManageProcurementProjectAddressComponent } from './components/manage-procurement-project-address/manage-procurement-project-address.component';
import { ManageProcurementProjectComponent } from './components/manage-procurement-project/manage-procurement-project.component';
import { ProjectDetailsComponent } from './components/project-details/project-details.component';
import { ProjectDistributorsGridComponent } from './components/project-distributors-grid/project-distributors-grid.component';
import { BomListComponent } from './containers/projects/bom-list/bom-list.component';
import { BomComponent } from './containers/projects/bom/bom.component';
import { LandingPageComponent } from './containers/projects/landing-page/landing-page.component';
import { ProjectsComponent } from './containers/projects/list/projects.component';
import { BomsResolverService } from './services/boms-resolver.service';
import { ProjectDetailsResolverService } from './services/project-details-resolver.service';
import { ProjectsResolverService } from './services/projects-resolver.service';
import { featureScopeLoader, featureScopeName } from './transloco.scope';

export const projectRoutes: Route[] = [
  {
    path: '',
    canActivate: [MepAuthenticateGuard],
    component: ProjectsComponent,
    resolve: { ProjectsResolverService },
  },
  {
    path: 'bomlist',
    pathMatch: 'full',
    component: BomListComponent,
    data: {
      menuType: 'Home',
      menuItemIds: ['menuProjects'],
    },
    resolve: { BomsResolverService },
  },
  {
    path: 'bom',
    pathMatch: 'full',
    component: BomComponent,
    data: {
      menuType: 'Home',
      menuItemIds: ['menuProjects'],
    },
  },
  {
    path: ':projectId',
    pathMatch: 'full',
    component: LandingPageComponent,
    resolve: { ProjectDetailsResolverService },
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
    SharedUiModule,
    FormsModule,
    ReactiveFormsModule,
    UtilsCommonModule,
    DxTooltipModule,
    SharedContentDistributorPricingStatusModule,
  ],
  declarations: [
    ProjectsComponent,
    ProjectDetailsComponent,
    LandingPageComponent,
    ProjectDistributorsGridComponent,
    CardComponent,
    BomListComponent,
    BomListGridComponent,
    BomComponent,
    BomGridComponent,
    ManageProcurementProjectComponent,
    ManageProcurementProjectAddressComponent,
    BomItemIdGroupingTemplateComponent,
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
export class SxuiProcurementProjectsFeatureModule {}
