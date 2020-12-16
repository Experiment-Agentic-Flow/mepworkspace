/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';

import { ClientController } from './client-controller';

describe('ClientController', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: []
    })
  );

  it('should be created', () => {
    const clientController: ClientController = TestBed.inject(ClientController);
    expect(clientController).toBeTruthy();
  });
});
