import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store, MemoizedSelector, combineReducers } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';

import { ContentDataEffects } from './content-data.effects';
import { ContentDataFacade } from './content-data.facade';

import { contentDataQuery } from './content-data.selectors';
import { LoadContentData, ContentDataLoaded } from './content-data.actions';
import { ContentDataState, contentDataReducer } from './content-data.reducer';
import { SearchResultsViewModel, FittingDataFilter } from '@hcworkspace/content-data';
import { readFirst, cold } from '@nrwl/angular/testing';
import { of } from 'rxjs/internal/observable/of';
import { EMPTY } from 'rxjs';

describe('ContentDataFacade', () => {
  let facade: ContentDataFacade;
  let store: MockStore<{ loaded: boolean }>;
  const initialState = {
    loaded: false};

  const contentDataFacade: ContentDataFacade = <any>{
    get loaded$(){return;},
    get allContentData$(){return;},
    get selectedContentData$(){return;},
    get selectedContentId$(){return;},
    loadAll(contentData){},
    selectRowItem(item){},
    onAddNewBDItem(item){}
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [], providers: [ {provide: ContentDataFacade, useFactory:()=>contentDataFacade}, provideMockStore({ initialState })] });

    store = TestBed.get(Store);

    facade = TestBed.get(ContentDataFacade);
  });

  it('loadAll() should return loaded == false', () => {
    const expected = cold('(a|)', { a: false });

    expect(facade.loaded$).toBeObservable(expected);
  });

});
