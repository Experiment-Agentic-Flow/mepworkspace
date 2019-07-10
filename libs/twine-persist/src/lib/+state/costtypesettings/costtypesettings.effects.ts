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
      // Your custom REST 'load' logic goes here. For now just return an empty object...
      return this.costtypeSettingsService.getCosttypeSettings().pipe(
        mergeMap(data => [new CosttypesettingsLoaded(data)])
      );
    },

    onError: (action: LoadCosttypesettings, error) => {
      console.error('Error', error);
      return new CosttypesettingsLoadError(error);
    }
  });

  @Effect()
  editCosttypeSettings$ = this.dataPersistence.pessimisticUpdate(CosttypesettingsActionTypes.CosttypeSettingsEdit, {
    run: (action: CosttypeSettingsEdit) => {
      return this.costtypeSettingsService.editCosttypeSettings(action.payload).pipe(mergeMap(data=> [new CosttypeSettingsEdited(data)]));
    },
    onError: (action: CosttypeSettingsEdit, error) => {
          console.error('Error', error);
     return new CosttypesettingsLoadError(error);
    }
  });

  // @Effect()
  // editCostType$ = this.dataPersistence.pessimisticUpdate(CosttypesettingsActionTypes.CosttypeSettingsEdit, {
  //   run: (action: CosttypeSettingsEdit) => {
  //     return this.costtypeSettingsService.editCosttypeSettings(action.payload).pipe(mergeMap(data => [new CosttypeSettingsEdited(action.payload)]));
  //   },
  //   onError: (action: CosttypeSettingsEdit, error) => {
  //     console.error('Error', error);
  //     return new CosttypesettingsLoadError(error);
  //   }
  // });

  constructor(private actions$: Actions, private costtypeSettingsService : CosttypeSettingsService,  private dataPersistence: DataPersistence<CosttypesettingsPartialState>) {}
}
