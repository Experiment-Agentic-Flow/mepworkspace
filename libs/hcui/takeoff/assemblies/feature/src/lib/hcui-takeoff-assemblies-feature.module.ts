import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { HcuiTakeoffSharedFeatureModule } from '@hcworkspace/hcui/takeoff/shared/feature';
import { SharedContentSearchFeatureModule } from '@hcworkspace/shared/content-search/feature';
import { SharedEstimatingUserInterfaceContentModule } from '@hcworkspace/shared/estimating/user-interface/content';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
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
    TranslocoModule,
    SharedContentSearchFeatureModule,
    HcuiTakeoffSharedFeatureModule,
    SharedEstimatingUserInterfaceContentModule,
    RouterModule.forChild(takeoffAssemblyTakeoffFeatureRoutes),
  ],
  declarations: [
    AssemblyTakeoffComponent, 
    AssemblyTakeoffPanelComponent
  ],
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
  exports: [AssemblyTakeoffComponent],
})
export class HcuiTakeoffAssembliesFeatureModule {}
