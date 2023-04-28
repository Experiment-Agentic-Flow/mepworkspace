import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Route, RouterModule } from '@angular/router';
import { ContentLifecycleToolGridComponent } from './components/content-lifecycle-tool-grid/content-lifecycle-tool-grid.component';

export const contentToolsFeatureRoutes: Route[] = [
  {
    path: 'contentLifeCycleTool',
    component: ContentLifecycleToolGridComponent,
  }
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(contentToolsFeatureRoutes),

  ],
  declarations: [ContentLifecycleToolGridComponent]
})
export class ConstructionContentPortalContentToolsFeatureModule {}
