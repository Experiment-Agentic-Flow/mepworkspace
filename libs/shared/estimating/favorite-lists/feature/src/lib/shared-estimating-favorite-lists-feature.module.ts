import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FavoriteListsContainerComponent } from './containers/favorite-lists-container.component';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SharedEstimatingUserInterfaceIndustryToolbarModule } from '@hcworkspace/shared/estimating/user-interface/industry-toolbar';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { FavoriteListsFolderTreeComponent } from './components/folder-tree/favorite-lists-folder-tree.component';
import { DxFormModule, DxToolbarModule, DxTooltipModule, DxTreeListModule } from 'devextreme-angular';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

@NgModule({
  imports: [
    CommonModule, 
    SharedEstimatingUserInterfaceIndustryToolbarModule,
    SharedUserInterfaceMepToolbarModule,
    SharedUserInterfaceMepSpinnerModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
    DxFormModule,
    DxToolbarModule,
    DxTooltipModule,
    DxTreeListModule
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
  declarations: [FavoriteListsContainerComponent, FavoriteListsFolderTreeComponent],
  exports: [FavoriteListsContainerComponent]
})
export class SharedEstimatingFavoriteListsFeatureModule {}
