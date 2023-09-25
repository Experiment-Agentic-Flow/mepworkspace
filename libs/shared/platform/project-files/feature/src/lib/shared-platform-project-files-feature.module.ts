import { ModuleWithProviders, NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FileManagementContainerComponent } from './containers/file-management-container/file-management-container.component';
import { FileListComponent } from './components/file-list/file-list.component';
import { DxFileUploaderModule, DxPopupModule, DxScrollViewModule, DxTreeViewModule } from 'devextreme-angular';
import { FoldersTreeViewComponent } from './components/folders-tree-view/folders-tree-view.component';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { SharedUserInterfaceMepInfographicModule } from '@hcworkspace/shared/user-interface/mep-infographic';

@NgModule({
  imports: [
    RouterModule,
    CommonModule,
    TranslocoModule,
    DxPopupModule,
    DxFileUploaderModule,
    DxTreeViewModule,
    DxScrollViewModule,
    SharedUserInterfaceMepInfographicModule,
  ],
  declarations: [FileManagementContainerComponent, FileListComponent, FoldersTreeViewComponent],
  exports: [FileManagementContainerComponent],
})
export class SharedPlatformProjectFilesFeatureModule {
  static overrideTranslations(translations: any): ModuleWithProviders<SharedPlatformProjectFilesFeatureModule> {
    return {
      ngModule: SharedPlatformProjectFilesFeatureModule,
      providers: [
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName,
            loader: featureScopeLoader(translations),
          },
          multi: true,
        },
      ],
    };
  }
}
