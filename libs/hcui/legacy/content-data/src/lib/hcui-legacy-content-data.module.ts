import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxDataGridModule, DxBoxModule } from 'devextreme-angular';
import { SearchComponent } from './components/search/search.component';
import { SearchItemComponent } from './containers/search-item/search-item.component';
import { Route } from '@angular/router';
import { DataGridComponent } from './components/data-grid/data-grid.component';
import { DxFormModule, DxButtonModule } from 'devextreme-angular';
import { SearchButtonsComponent } from './components/search-buttons/search-buttons.component';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromContentData from './+state/content-data.reducer';
import { ContentDataEffects } from './+state/content-data.effects';
import { HcuiLegacyLuckinsModule } from '@hcworkspace/hcui/legacy/luckinsmodule';
import { ItemDetailsComponent } from './components/item-details/item-details.component';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { DxiItemModule } from 'devextreme-angular/ui/nested';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { MepAuthenticateGuard } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ContentDataConfig } from './config/content-data.config';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

export const searchItemRoutes: Route[] = [
  { path: '', component: SearchItemComponent, canActivate: [MepAuthenticateGuard] },
];

@NgModule({
  imports: [
    CommonModule,
    DxFormModule,
    DxButtonModule,
    DxDataGridModule,
    FeatureToggleModule,
    DxBoxModule,
    DxiItemModule,
    StoreModule.forFeature(fromContentData.CONTENTDATA_FEATURE_KEY, fromContentData.contentDataReducer, {
      initialState: fromContentData.initialState,
    }),
    EffectsModule.forFeature([ContentDataEffects]),
    HcuiLegacyLuckinsModule,
    SharedLegacyUtilsCommonModule,
    SharedLegacyUiModule,
    SharedUserInterfaceMepSpinnerModule,
  ],
  declarations: [SearchComponent, SearchItemComponent, DataGridComponent, SearchButtonsComponent, ItemDetailsComponent],
  exports: [SearchComponent, SearchItemComponent, DataGridComponent, SearchButtonsComponent],
})
export class HcuiLegacyContentDataModule {
  static forRoot(config: ContentDataConfig): ModuleWithProviders<HcuiLegacyContentDataModule> {
    return {
      ngModule: HcuiLegacyContentDataModule,
      providers: [{ provide: ContentDataConfig, useValue: config }],
    };
  }
}
