import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { Vendorweb3dRequestLicenseFacade } from './request-license.facade';
import { RequestedLicensePartialState } from './request-license.reducer';
import { provideMockActions } from '@ngrx/effects/testing';
import * as RequestLicenseActions from './request-license.actions';

describe('RequestLicenseFacade', () => {
  let actions$: ReplaySubject<number>;
  let store: MockStore<RequestedLicensePartialState>;
  let requestLicenseFacade: Vendorweb3dRequestLicenseFacade;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      providers: [Vendorweb3dRequestLicenseFacade, provideMockStore(), provideMockActions(() => actions$)],
    });

    store = TestBed.inject(Store) as MockStore<RequestedLicensePartialState>;
    requestLicenseFacade = TestBed.inject(Vendorweb3dRequestLicenseFacade);
    jest.spyOn(store, 'dispatch');
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    expect(requestLicenseFacade).toBeTruthy();
  });

  describe('Route Folder Popup', () => {
    it('setRequestedLicense should dispatch an action to set hide route folder popup', () => {
      requestLicenseFacade.setRequestedLicense(true);
      expect(store.dispatch).toHaveBeenCalledWith(RequestLicenseActions.setRequestedLicense({ value: true }));
    });

    it('should dispatch an action to set null hide route folder popup', () => {
      requestLicenseFacade.setRequestedLicense(null);
      expect(store.dispatch).toHaveBeenCalledWith(RequestLicenseActions.setRequestedLicense({ value: null }));
    });
  });
});
