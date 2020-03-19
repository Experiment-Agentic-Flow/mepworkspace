import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';

import { ModalPartialState } from './modal.reducer';
import { LoadModal, ModalLoaded, ModalLoadError, ModalActionTypes } from './modal.actions';

@Injectable()
export class ModalEffects {
  @Effect() loadModal$ = this.dataPersistence.fetch(ModalActionTypes.LoadModal, {
    run: (action: LoadModal, state: ModalPartialState) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      return new ModalLoaded([]);
    },

    onError: (action: LoadModal, error) => {
      console.error('Error', error);
      return new ModalLoadError(error);
    }
  });

  constructor(private actions$: Actions, private dataPersistence: DataPersistence<ModalPartialState>) {}
}
