/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { HangersTokenProvider } from './hangers-token-provider';

describe('HangerURLProvider', () => {
  const initialState = {
    hangers: {
      accessToken: 'dummy-token',
    },
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [HangersTokenProvider, provideMockStore({ initialState })],
    })
  );

  it('should be created', () => {
    const service: HangersTokenProvider = TestBed.inject(HangersTokenProvider);
    expect(service).toBeTruthy();
  });

  it('getToken should return token', () => {
    const service: HangersTokenProvider = TestBed.inject(HangersTokenProvider);

    const expectedTokenResult = 'dummy-token';
    const actualTokenResult = service.getToken();

    expect(actualTokenResult).toEqual(expectedTokenResult);
  });
});
