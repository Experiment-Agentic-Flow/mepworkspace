import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { Vendorweb3dGuestTermsFacade } from './guest-terms.facade';
import { GuestTermsPartialState } from './guest-terms.reducer';
import { provideMockActions } from '@ngrx/effects/testing';
import * as GuestTermsActions from './guest-terms.actions';

describe('Vendorweb3dGuestTermsFacade', () => {
  let actions$: ReplaySubject<number>;
  let store: MockStore<GuestTermsPartialState>;
  let guestTermsFacade: Vendorweb3dGuestTermsFacade;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      providers: [Vendorweb3dGuestTermsFacade, provideMockStore(), provideMockActions(() => actions$)],
    });

    store = TestBed.inject(Store) as MockStore<GuestTermsPartialState>;
    guestTermsFacade = TestBed.inject(Vendorweb3dGuestTermsFacade);
    jest.spyOn(store, 'dispatch');
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    expect(guestTermsFacade).toBeTruthy();
  });

  describe('Guest Terms Facade', () => {
    it('setGuestTerms should dispatch an action to set guest terms accepted', () => {
      guestTermsFacade.setGuestTerms(true);
      expect(store.dispatch).toHaveBeenCalledWith(GuestTermsActions.setGuestTerms({ value: true }));
    });

    it('should dispatch an action to set null for accepted gust terms', () => {
      guestTermsFacade.setGuestTerms(null);
      expect(store.dispatch).toHaveBeenCalledWith(GuestTermsActions.setGuestTerms({ value: null }));
    });
  });
});
