import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import * as CustomItemsTakeoffAction from './custom-items-takeoff.actions';
import { CustomItemsTakeoffFacade } from './custom-items-takeoff.facade';

describe('CustomItemsTakeoffFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [CustomItemsTakeoffFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should create', () => {
    const subject = TestBed.inject(CustomItemsTakeoffFacade);
    expect(subject).toBeTruthy();
  });

  describe('customItemSelected', () => {
    it('should dispatch the customItemSelected action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(CustomItemsTakeoffFacade);
      subject.customItemSelected('catalog', 'item-id');

      expect(dispatchSpy).toHaveBeenCalledWith(
        CustomItemsTakeoffAction.customItemSelected({ catalog: 'catalog', itemId: 'item-id' })
      );
    });
  });
});
