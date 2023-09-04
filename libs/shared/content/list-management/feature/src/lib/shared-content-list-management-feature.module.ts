import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContentListTreeComponent } from './components/content-list-tree/content-list-tree.component';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { DxTreeListModule } from 'devextreme-angular';
import { SharedContentListManagementDataAccessModule } from '../../../data-access/src/lib/shared-content-list-management-data-access.module';

@NgModule({
  imports: [
    CommonModule,
    SharedContentListManagementDataAccessModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
    DxTreeListModule,
  ],
  declarations: [ContentListTreeComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
  exports: [ContentListTreeComponent],
})
export class SharedContentListManagementFeatureModule {}
