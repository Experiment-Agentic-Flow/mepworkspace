import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { AddListItemFacade } from './add-list-item.facade';
import { ReplaySubject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import * as ContentListAction from './content-list-management.actions';

describe('AddListItemFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [AddListItemFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    const subject = TestBed.inject(AddListItemFacade);
    expect(subject).toBeTruthy();
  });
  
  describe('itemSelectedToAdd', () => {
    it('should dispatch an action containing the item provider and item id ', () => {
      const store = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

      const subject = TestBed.inject(AddListItemFacade);
      
      subject.itemSelectedToAdd('provider', 'item-id');

      expect(dispatchSpy).toHaveBeenCalledWith(ContentListAction.itemSelectedToAdd({ itemProvider: 'provider', itemId: 'item-id'}));
    });
  });
});
