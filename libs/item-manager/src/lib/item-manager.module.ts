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
import { ContentPaneComponent } from './components/content-pane/content-pane.component';
import { ItemListComponent } from './components/item-list/item-list.component';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { AuthenticateModule } from '@hcworkspace/authenticate';
import { ModalAddNewComponent } from './components/modal-add-new/modal-add-new.component';
import { NgbModalModule } from '@ng-bootstrap/ng-bootstrap';


@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromItemManager.ITEMMANAGER_FEATURE_KEY, fromItemManager.itemManagerReducer),
    UiCommonModule,
    AuthenticateModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    EffectsModule.forFeature([ItemManagerEffects]),
    NgbModalModule
  ],
  providers: [ItemManagerFacade],
  entryComponents: [ModalAddNewComponent],
  declarations: [ItemManagerComponent, ContentPaneComponent, ItemListComponent, ModalAddNewComponent]
})
export class ItemManagerModule {}
