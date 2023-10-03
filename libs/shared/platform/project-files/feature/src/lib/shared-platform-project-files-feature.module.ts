import { ModuleWithProviders, NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ProjectFilesSelectorComponent } from './containers/project-files-selector/project-files-selector.component';
import { FileListComponent } from './components/file-list/file-list.component';
import { DxFileUploaderModule, DxPopupModule, DxScrollViewModule, DxTreeViewModule } from 'devextreme-angular';
import { FoldersTreeViewComponent } from './components/folders-tree-view/folders-tree-view.component';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { featureScopeName, featureScopeLoader } from './transloco.scope';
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
  declarations: [ProjectFilesSelectorComponent, FileListComponent, FoldersTreeViewComponent],
  exports: [ProjectFilesSelectorComponent, FoldersTreeViewComponent],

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
})
export class SharedPlatformProjectFilesFeatureModule {}
