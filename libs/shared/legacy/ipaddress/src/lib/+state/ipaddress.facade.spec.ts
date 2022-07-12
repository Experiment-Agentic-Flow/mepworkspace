import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { TestBed } from '@angular/core/testing';
import { IpAddressFacade } from './ipaddress.facade';
import { EMPTY, of } from 'rxjs';
import { ipAddressQuery } from './ipAddress.selectors';
import { IpAddressPartialState, IpAddressState } from './ipaddress.reducer';
import { Store } from '@ngrx/store';
import { IpAddressLoad } from './ipaddress.actions';

describe('IpAddressFacade', () => {
  const initialState: IpAddressState = {
    ip: null,
  };
  let store: MockStore<IpAddressPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        IpAddressFacade,
        provideMockStore({
          initialState,
        }),
      ],
    });
    store = TestBed.inject(MockStore);
  });

  it('IpAddressFacade should be created', () => {
    const service: IpAddressFacade = TestBed.inject(IpAddressFacade);
    expect(service).toBeTruthy();
  });

  it('userIpAddress$ should return the IpAddress', () => {
    const ip = '10.1.2.123';
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === ipAddressQuery.getIpAddress) {
        return of(ip);
      }
      return EMPTY;
    });

    const facade = new IpAddressFacade(store);
    expect(facade.userIpAddress$).toBeDefined();

    const emits = [];
    facade.userIpAddress$.subscribe((ip) => {
      emits.push(ip);
    });
    expect(emits).toEqual([ip]);
  });

  it('loadIpAddress() should dispatch a LoadLicense action', () => {
    const facade = TestBed.inject(IpAddressFacade);
    const store = TestBed.inject(Store);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade.loadIpAddress();

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(jasmine.any(IpAddressLoad));
  });
});
