import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FlexLayoutModule } from '@angular/flex-layout';
import { Route, RouterModule } from '@angular/router';
import { SharedContentDistributorPricingStatusModule } from '@hcworkspace/shared/content/distributor/pricing/feature';
import { MepAuthenticateGuard } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SharedProjectsFeatureModule } from '@hcworkspace/shared/projects/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxTooltipModule } from 'devextreme-angular';

import { CardComponent } from './components/card/card.component';
import { ManageProcurementProjectAddressComponent } from './components/manage-procurement-project-address/manage-procurement-project-address.component';
import { ManageProcurementProjectComponent } from './components/manage-procurement-project/manage-procurement-project.component';
import { ProjectDetailsComponent } from './components/project-details/project-details.component';
import { ProjectDistributorsGridComponent } from './components/project-distributors-grid/project-distributors-grid.component';
import { ProjectsComponent } from './containers/projects/list/projects.component';
import { ProjectsResolverService } from './services/projects-resolver.service';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { SharedContactsUiModule } from '@hcworkspace/shared-platform-mep-contacts-ui';

export const projectRoutes: Route[] = [
  {
    path: '',
    canActivate: [MepAuthenticateGuard],
    component: ProjectsComponent,
    resolve: { data: ProjectsResolverService },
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
    SharedUserInterfaceMepNavigationBreadcrumbsModule,
    SharedLegacyUiModule,
    SharedLegacyUtilsCommonModule,
    DxTooltipModule,
    SharedContactsUiModule,
    SharedContentDistributorPricingStatusModule,
  ],
  declarations: [
    ProjectsComponent,
    ProjectDetailsComponent,
    ProjectDistributorsGridComponent,
    CardComponent,
    ManageProcurementProjectComponent,
    ManageProcurementProjectAddressComponent,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})
export class SharedProjectsDesktopUiProjectsFeatureModule {}

