import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { featureScopeFactory } from './transloco.scope';
import { ModusAngularComponentsModule } from '@trimble-oss/moduswebcomponents-angular';
import { BranchSearchComponent } from './containers/branch-search.component';
import { DxSelectBoxModule } from 'devextreme-angular';
import { ReactiveFormsModule } from '@angular/forms';
import { BranchSearchGridComponent } from './components/branch-search-grid.component';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { ActionsCellTemplateComponent } from './components/templates/actions-cell-temaplate.component';

export const branchSearchFeatureRoutes: Routes = [
  {
    path: '',
    component: BranchSearchComponent,
  }
];

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    DxSelectBoxModule,
    ReactiveFormsModule,
    ModusAngularComponentsModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepSpinnerModule,
    RouterModule.forChild(branchSearchFeatureRoutes)
  ],
  declarations: [
    BranchSearchComponent, 
    BranchSearchGridComponent,
    ActionsCellTemplateComponent
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    }
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AdminAssistPortalBranchSearchFeatureModule {}