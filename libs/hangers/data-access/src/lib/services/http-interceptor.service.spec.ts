/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { HttpHandler, HttpRequest } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Store, StoreModule } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { HangersState } from '../+state/hangers.reducer';
import { getAccessToken } from '../+state/hangers.selectors';

import { HttpInterceptorService } from './http-interceptor.service';
import { TokenProvider } from './token.provider';

describe('HttpInterceptorService', () => {
  const mockedState = {
    accessToken: '',
    sessionId: '',
    distributionKey: '',
    progressStatus: '',
    prepareStatus: '',
    issues: [],
    platformURL: '',
    hangersOptions: {
      TableName: '',
      EqualDistances: false,
      DistanceFromFitting: 0.0,
    },
    // Hardcoded tables for backup if server is not working/running
    table: null,
    tables: null,
    hangersOptionsLoaded: false,
    distributionPreferences: { equalDistances: false, distanceFromFitting: 250, tableId: null },
    validSelection: false,
    spinnerLabel: '',
    spinnerVisible: false,
  };

  let store: MockStore<HangersState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [Store, provideMockStore({ initialState: mockedState })],
      imports: [StoreModule.forRoot({})],
    }).compileComponents();
  });

  beforeEach(() => {
    store = TestBed.inject<Store<HangersState>>(Store) as MockStore<HangersState>;
    store.setState({ ...mockedState });
    store.refreshState();

    store.overrideSelector(getAccessToken, 'tokenA');

    jasmine.clock().uninstall();
    jasmine.clock().install();
  });

  afterEach(() => {
    jasmine.clock().uninstall();
  });

  it('intercept should add bearer token', () => {
    // Arrange

    const httpInterceptor = new HttpInterceptorService(store);
    const handlerMock = new HttpHandlerMock();
    const expectedToken = 'tokenA';
    const dummyRequest: HttpRequest<any> = new HttpRequest<any>('GET', 'url');
    let actual: HttpRequest<any> = null;
    spyOn(handlerMock, 'handle').and.callFake((request) => {
      actual = request;
      return null;
    });

    // Act
    httpInterceptor.intercept(dummyRequest, handlerMock);

    // Assert
    expect(actual.headers.get('Authorization')).toBe('Bearer ' + expectedToken);
  });
});

class TokenProviderMock implements TokenProvider {
  public getToken(): string {
    throw new Error('Method not implemented.');
  }
}

class HttpHandlerMock implements HttpHandler {
  handle(req: HttpRequest<any>): import('rxjs').Observable<import('@angular/common/http').HttpEvent<any>> {
    throw new Error('Method not implemented.');
  }
}
