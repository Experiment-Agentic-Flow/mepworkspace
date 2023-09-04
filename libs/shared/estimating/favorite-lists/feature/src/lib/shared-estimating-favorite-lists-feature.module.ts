import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common';
import { FavoriteListsContainerComponent } from './containers/favorite-lists-container.component';
import { SharedEstimatingUserInterfaceIndustryToolbarModule } from '@hcworkspace/shared/estimating/user-interface/industry-toolbar';
import { DxFormModule, DxToolbarModule, DxTooltipModule, DxTreeListModule } from 'devextreme-angular';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SharedContentListManagementFeatureModule } from '@hcworkspace/shared/content/list-management/feature';

@NgModule({
  imports: [
    CommonModule, 
    SharedEstimatingUserInterfaceIndustryToolbarModule,
    SharedContentListManagementFeatureModule
  ],
  declarations: [FavoriteListsContainerComponent],
  exports: [FavoriteListsContainerComponent]
})
export class SharedEstimatingFavoriteListsFeatureModule {}
