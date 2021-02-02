import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxDataGridModule, DxBoxModule } from 'devextreme-angular';
import { SearchComponent } from './components/search/search.component';
import { SearchItemComponent } from './containers/search-item/search-item.component';
import { Route } from '@angular/router';
import { DataGridComponent } from './components/data-grid/data-grid.component';
import { DxFormModule, DxButtonModule } from 'devextreme-angular';
import { SearchButtonsComponent } from './components/search-buttons/search-buttons.component';
import { StoreModule} from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromContentData from './+state/content-data.reducer';
import { ContentDataEffects } from './+state/content-data.effects';
import { ContentDataFacade } from './+state/content-data.facade';
import { DataPersistence } from '@nrwl/angular';
import { ContentDataService } from './services/content-data.service';
import { LuckinsModule } from '@hcworkspace/luckinsmodule';
import { ItemDetailsComponent } from './components/item-details/item-details.component';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { DxiItemModule } from 'devextreme-angular/ui/nested';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { MepAuthenticateGuard } from '@hcworkspace/shared/mep-authenticate/data-access';
import { ContentDataConfig } from './config/content-data.config';
import { TicksheetService } from './services/ticksheet.service';
import { contentDataReducer, initialState, CONTENTDATA_FEATURE_KEY } from './+state/content-data.reducer';

export const searchItemRoutes: Route[] = [{ path: '', component: SearchItemComponent, canActivate: [MepAuthenticateGuard] }];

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
      initialState: fromContentData.initialState
    }),
    EffectsModule.forFeature([ContentDataEffects]),
    EffectsModule.forRoot([DataPersistence]),
    LuckinsModule,
    UtilsCommonModule
  ],
  declarations: [SearchComponent, SearchItemComponent, DataGridComponent, SearchButtonsComponent, ItemDetailsComponent],
  exports: [SearchComponent, SearchItemComponent, DataGridComponent, SearchButtonsComponent],
})
export class ContentDataModule {
  static forRoot(config: ContentDataConfig): ModuleWithProviders<ContentDataModule> {
    return {
      ngModule: ContentDataModule,
      providers: [{ provide: ContentDataConfig, useValue: config }]
    };
  }
}
