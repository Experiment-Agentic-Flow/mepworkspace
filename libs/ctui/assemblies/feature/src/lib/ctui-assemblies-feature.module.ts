import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { AngularSplitModule } from 'angular-split';
import { DxTreeListModule } from 'devextreme-angular';
import { AssembliesComponent } from './components/assemblies/assemblies.component';
import { FolderTreeComponent } from './components/folder-tree/folder-tree.component';
import { AssembliesContainerComponent } from './containers/assemblies-container/assemblies-container.component';
import { SharedUiModule } from '@hcworkspace/shared/ui';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { CtuiAssembliesModelModule } from '@hcworkspace/ctui/assemblies/model';

@NgModule({
  imports: [
    CommonModule,
    DxTreeListModule,
    AngularSplitModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    SharedUserInterfaceMepGridModule,
    SharedUiModule,
    CtuiAssembliesModelModule
  ],
  declarations: [FolderTreeComponent, AssembliesComponent, AssembliesContainerComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})
export class CtuiAssembliesFeatureModule {}
