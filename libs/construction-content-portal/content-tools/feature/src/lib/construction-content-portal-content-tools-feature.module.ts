import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Route, RouterModule } from '@angular/router';
import { ContentLifecycleToolGridComponent } from './components/content-lifecycle-tool-grid/content-lifecycle-tool-grid.component';
import { DxButtonModule, DxSwitchModule, DxTreeListModule } from 'devextreme-angular';
import { SharedUserInterfaceToggleButtonModule } from '@hcworkspace/shared/user-interface/toggle-button';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { featureScopeName, featureScopeLoader } from './transloco.scope';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { CanDeactivateGuard } from '@hcworkspace/shared/utilities/routing';


export const contentToolsFeatureRoutes: Route[] = [
  {
    path: 'contentLifeCycleTool',
    component: ContentLifecycleToolGridComponent,
    canDeactivate: [CanDeactivateGuard]
  }
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(contentToolsFeatureRoutes),
    DxTreeListModule,
    DxSwitchModule,
    DxButtonModule,
    SharedUserInterfaceToggleButtonModule,
    TranslocoModule,
    TranslocoLocaleModule,
  ],
  declarations: [ContentLifecycleToolGridComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})
export class ConstructionContentPortalContentToolsFeatureModule {}
