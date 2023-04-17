import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Route, RouterModule } from '@angular/router';
import { SchemaManagementGridComponent } from './components/schema-management-grid/schema-management-grid.component';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { featureScopeLoader, featureScopeName } from './transloco.scope';

export const schemaManagementFeatureRoutes: Route[] = [
  {
    path: '',
    component: SchemaManagementGridComponent,
  }
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(schemaManagementFeatureRoutes),
    TranslocoModule
  ],
  declarations: [
    SchemaManagementGridComponent
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})
export class ConstructionContentPortalSchemaManagementFeatureModule {}
