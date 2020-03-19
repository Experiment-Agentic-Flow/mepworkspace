import { NgModule, ModuleWithProviders } from '@angular/core';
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
import { ShareModule } from '@hcworkspace/share';
import { AuthenticateModule } from '@hcworkspace/authenticate';
import { ItemManagerConfig } from './config/item-manager.config'
import { ItemManagerService } from './services/item-manager.service';
import { FormsModule } from '@angular/forms';
import { ModalService, ModalComponent } from '@hcworkspace/modal';
import { ModalTemplateComponent } from '../../../modal/src/lib/templates/confirmdenyinput/confirmdenyinputmodal.template';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromItemManager.ITEMMANAGER_FEATURE_KEY, fromItemManager.itemManagerReducer),
    ShareModule,
    AuthenticateModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    EffectsModule.forFeature([ItemManagerEffects]),
    FormsModule
  ],
  providers: [ItemManagerFacade, ModalService, ItemManagerService],
  entryComponents: [ModalComponent, ModalTemplateComponent],
  declarations: [ItemManagerComponent, ContentPaneComponent, ModalTemplateComponent, ItemListComponent, ModalComponent]
})
export class ItemManagerModule {

  static forRoot(config: ItemManagerConfig): ModuleWithProviders {
    return {
      ngModule: ItemManagerModule,
      providers: [{ provide: ItemManagerConfig, useValue: config }]
    };
}
}