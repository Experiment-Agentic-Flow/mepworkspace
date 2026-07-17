import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';

import { TagsFacade } from './tags.facade';
import * as TagsActions from './tags.actions';

describe('TagsFacade', () => {
  let facade: TagsFacade;
  let store: MockStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TagsFacade, provideMockStore()],
    });

    facade = TestBed.inject(TagsFacade);
    store = TestBed.inject(MockStore);
  });

  it('should be created', () => {
    expect(facade).toBeTruthy();
  });

  it('should dispatch getTags with params', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const params = { query: 'bolt', pageIndex: 2, pageSize: 10 };

    facade.getTags(params);

    expect(dispatchSpy).toHaveBeenCalledWith(TagsActions.getTags(params));
  });
});
