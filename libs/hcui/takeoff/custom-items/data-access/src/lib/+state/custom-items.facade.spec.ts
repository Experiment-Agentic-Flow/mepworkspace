import { TestBed } from '@angular/core/testing';
import { TakeoffCustomItemsFacade } from './custom-items.facade';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { TakeoffCustomItemsPartialState, TakeoffCustomItemsState } from './custom-items.reducer';
import { Store } from '@ngrx/store';
import { RequestOptions } from '../models/request-options';
import * as takeoffCustomItemsActions from './custom-items.actions';

describe('TakeoffCustomItemsFacade', () => {
  let store: MockStore<TakeoffCustomItemsPartialState>;
  const initialState: TakeoffCustomItemsState = {
    dataSourceConfiguration: undefined
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TakeoffCustomItemsFacade, provideMockStore({ initialState })],
    });
    store = TestBed.inject(Store) as MockStore<TakeoffCustomItemsPartialState>;
    spyOn(store, 'dispatch');
  });

  it('should be created', () => {
    const subject = TestBed.inject(TakeoffCustomItemsFacade);
    expect(subject).toBeTruthy();
  });

  it('getDataSourceConfiguration should dispatch a getDataSourceConfiguration action', () => {
    const subject = TestBed.inject(TakeoffCustomItemsFacade);
    let requestOptions: RequestOptions = { filterOptions: { estimateId: '1' } };
    let dataSource = {} as any;
    subject.getDataSourceConfiguration(dataSource, requestOptions);

    expect(store.dispatch).toHaveBeenCalledWith(
      takeoffCustomItemsActions.getDataSourceConfiguration({ dataSource: dataSource, requestOptions: requestOptions })
    );
  });
});
