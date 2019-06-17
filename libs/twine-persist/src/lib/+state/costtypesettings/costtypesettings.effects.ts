import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { CosttypesettingsPartialState } from './costtypesettings.reducer';
import {
  LoadCosttypesettings,
  CosttypesettingsLoaded,
  CosttypesettingsLoadError,
  CosttypesettingsActionTypes,
  CosttypeSettingsEdit,
  CosttypeSettingsEdited
} from './costtypesettings.actions';
import { map,mergeMap } from 'rxjs/operators';
import {CosttypeSettingsService} from '../../costtypesettings/services/costtypesettings.service'

@Injectable()
export class CosttypesettingsEffects {
  @Effect()
  loadCosttypesettings$ = this.dataPersistence.fetch(CosttypesettingsActionTypes.LoadCosttypesettings, {
    run: (action: LoadCosttypesettings, state: CosttypesettingsPartialState) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      return new CosttypesettingsLoaded([]);
    },

    onError: (action: LoadCosttypesettings, error) => {
      console.error('Error', error);
      return new CosttypesettingsLoadError(error);
    }
  });

  // @Effect()
  // editCostType$ = this.dataPersistence.pessimisticUpdate(CosttypesettingsActionTypes.CosttypeSettingsEdit, {
  //   run: (action: CosttypeSettingsEdit) => {
  //     return this.costtypeSettingsService.editCosttypeSettings().pipe(mergeMap(data => [new CosttypeSettingsEdited()]));
  //   },
  //   onError: (action: CosttypeSettingsEdit, error) => {
  //     console.error('Error', error);
  //     return new CosttypesettingsLoadError(error);
  //   }
  // });

  constructor(private actions$: Actions, private costtypeSettingsService : CosttypeSettingsService,  private dataPersistence: DataPersistence<CosttypesettingsPartialState>) {}
}
