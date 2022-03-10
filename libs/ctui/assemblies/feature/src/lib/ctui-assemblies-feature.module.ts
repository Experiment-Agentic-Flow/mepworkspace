import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { SharedUiModule } from '@hcworkspace/shared/ui';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { AngularSplitModule } from 'angular-split';
import { AssembliesComponent } from './components/assemblies/assemblies.component';
import { FolderTreeComponent } from './components/folder-tree/folder-tree.component';
import { AssembliesContainerComponent } from './containers/assemblies-container/assemblies-container.component';
import { featureScopeLoader, featureScopeName } from './transloco.scope';

@NgModule({
  imports: [
    CommonModule,
    AngularSplitModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    SharedUserInterfaceMepGridModule,
    SharedUiModule,
  ],
  declarations: [FolderTreeComponent, AssembliesComponent, AssembliesContainerComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ]
})
export class CtuiAssembliesFeatureModule { }
