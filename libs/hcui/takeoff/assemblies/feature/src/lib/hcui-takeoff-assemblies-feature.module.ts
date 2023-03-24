import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Route, RouterModule } from '@angular/router';
import { HcuiTakeoffAssembliesDataAccessModule } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { HcuiTakeoffSharedFeatureModule } from '@hcworkspace/hcui/takeoff/shared/feature';
import { SharedContentSearchFeatureModule } from '@hcworkspace/shared/content-search/feature';
import { SharedEstimatingUserInterfaceContentModule } from '@hcworkspace/shared/estimating/user-interface/content';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { AssemblyTakeoffDetailComponent } from './components/assembly-takeoff-detail/assembly-takeoff-detail.component';
import { AssemblyTakeoffPanelComponent } from './components/assembly-takeoff-panel/assembly-takeoff-panel.component';
import { AssemblyTakeoffComponent } from './container/assembly-takeoff-search/assembly-takeoff.component';
import { featureScopeLoader, featureScopeName } from './transloco.scope';

export const takeoffAssemblyTakeoffFeatureRoutes: Route[] = [
  {
    path: 'takeoff',
    component: AssemblyTakeoffComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TranslocoModule,
    SharedContentSearchFeatureModule,
    HcuiTakeoffSharedFeatureModule,
    HcuiTakeoffAssembliesDataAccessModule,
    SharedEstimatingUserInterfaceContentModule,
    RouterModule.forChild(takeoffAssemblyTakeoffFeatureRoutes),
  ],
  declarations: [AssemblyTakeoffComponent, AssemblyTakeoffPanelComponent, AssemblyTakeoffDetailComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: featureScopeName,
        loader: featureScopeLoader,
      },
      multi: true,
    },
  ],
  exports: [AssemblyTakeoffComponent, AssemblyTakeoffDetailComponent],
})
export class HcuiTakeoffAssembliesFeatureModule {}
