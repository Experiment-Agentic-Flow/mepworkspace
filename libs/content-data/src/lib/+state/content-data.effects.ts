import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';

import { ContentDataPartialState, CONTENTDATA_FEATURE_KEY, ContentDataState } from './content-data.reducer';
import {
  LoadContentData,
  ContentDataLoaded,
  ContentDataLoadError,
  ContentDataActionTypes,
} from './content-data.actions';
import { map, mergeMap } from 'rxjs/operators';
import { ContentDataService } from '../services/content-data.service';

@Injectable()
export class ContentDataEffects {
  @Effect() loadContentData$ = this.dataPersistence.fetch(ContentDataActionTypes.LoadContentData, {
    run: (action: LoadContentData, state: ContentDataPartialState) => {
      // const catalogBody: FittingDataFilter = {
      //   searchWords: action.payload,
      //   startRecordIndex: 0,
      //   recordCount: 1000,
      //   unitsOriginID:  null,
      //   manufacturerID: null,
      //   productDisciplineID: 2
      // }
      this.contentDataService.getContentData(action.payload).pipe(map (data => {
       return new ContentDataLoaded(data);
      }));
    },

    onError: (action: LoadContentData, error) => {
      console.error('Error', error);
      return new ContentDataLoadError(error);
    }
  });

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<ContentDataPartialState>,
    private contentDataService: ContentDataService) {}
}
