/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { HangerURLProvider } from './hangers-url-provider';

describe('HangerURLProvider', () => {
  const initialState = {
    hangers: {
      platformURL: 'dummy-url'
    }
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [HangerURLProvider, provideMockStore({ initialState })]
    })
  );

  it('should be created', () => {
    const service: HangerURLProvider = TestBed.inject(HangerURLProvider);
    expect(service).toBeTruthy();
  });

  it('getURL should return url', () => {
    const service: HangerURLProvider = TestBed.inject(HangerURLProvider);
    
    const expectedUrlResult = 'dummy-url';
   
    const actualUrlResult = service.getURL();

    expect(actualUrlResult).toEqual(expectedUrlResult);
  });
});
