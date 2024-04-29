import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedUserInterfaceMepInfographicModule } from '@hcworkspace/shared/user-interface/mep-infographic';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { DxFileUploaderModule, DxPopupModule, DxScrollViewModule, DxTreeViewModule } from 'devextreme-angular';
import { FileListComponent } from './components/file-list/file-list.component';
import { FoldersTreeViewComponent } from './components/folders-tree-view/folders-tree-view.component';
import { ProjectFilesSelectorComponent } from './containers/project-files-selector/project-files-selector.component';
import { featureScopeFactory } from './transloco.scope';
import { FormsModule } from '@angular/forms';

@NgModule({
  imports: [
    RouterModule,
    CommonModule,
    FormsModule,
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
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class SharedPlatformProjectFilesFeatureModule {}
