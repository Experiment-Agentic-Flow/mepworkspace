import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromItemManager from './+state/item-manager/item-manager.reducer';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ItemManagerEffects } from './+state/item-manager/item-manager.effects';
import { ItemManagerFacade } from './+state/item-manager/item-manager.facade';
import { ItemManagerComponent } from './containers/item-manager/item-manager.component';
import { NavigationPaneComponent } from './components/navigation-pane/navigation-pane.component';
import { ItemListComponent } from './components/item-list/item-list.component';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { AuthenticateModule } from '@hcworkspace/authenticate';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromItemManager.ITEMMANAGER_FEATURE_KEY, fromItemManager.itemManagerReducer),
    UiCommonModule,
    AuthenticateModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    EffectsModule.forFeature([ItemManagerEffects])
  ],
  providers: [ItemManagerFacade],
  declarations: [ItemManagerComponent, NavigationPaneComponent, ItemListComponent]
})
export class ItemManagerModule {}
