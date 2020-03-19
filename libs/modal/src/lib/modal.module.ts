import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromModal from './+state/modal/modal.reducer';
import { ModalEffects } from './+state/modal/modal.effects';
import { ModalFacade } from './+state/modal/modal.facade';
import { ModalComponent } from './modal/modal.component';
import { InsertionDirective } from './directives/insertion.directive';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromModal.MODAL_FEATURE_KEY, fromModal.reducer),
    EffectsModule.forFeature([ModalEffects]),
  ],
  providers: [ModalFacade],
  declarations: [ModalComponent, InsertionDirective],
  entryComponents: [ModalComponent]
})
export class ModalModule {}
