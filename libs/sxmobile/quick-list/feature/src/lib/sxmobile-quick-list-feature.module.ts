import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { canActivateWithValidAuthentication } from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { featureScopeFactory } from './transloco.scope';
import { QuickListComponent } from './containers/quick-list/quick-list.component';
import { QuickListItemComponent } from './components/quick-list-item/quick-list-item.component';
import { QuickListProjectResolverService } from './services/quick-list-project-resolver.service';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { DxDateBoxModule } from 'devextreme-angular';
import { SxmobileSharedDataAccessModule } from '@hcworkspace/sxmobile/shared/data-access';
import { SxmobileSharedFeatureModule } from '@hcworkspace/sxmobile/shared/feature';
import { SxmobileProjectsFeatureModule } from '@hcworkspace/sxmobile/projects/feature';

export const quickListRoutes: Route[] = [
  {
    path: ':projectId',
    canActivate: [canActivateWithValidAuthentication],
    component: QuickListComponent,
    resolve: { data: QuickListProjectResolverService },
  },
];

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    TranslocoDirective,
    RouterModule.forChild(quickListRoutes),
    SharedUserInterfaceMepSpinnerModule,
    FormsModule,
    ReactiveFormsModule,
    NgSelectModule,
    DxDateBoxModule,
    SxmobileSharedDataAccessModule,
    SxmobileSharedFeatureModule,
    SxmobileProjectsFeatureModule,
  ],
  declarations: [QuickListComponent, QuickListItemComponent],
  exports: [],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SxmobileQuickListFeatureModule {}
