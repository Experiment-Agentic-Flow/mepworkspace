/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { TestBed } from '@angular/core/testing';
import { DataSharingService } from './data-sharing-service';

describe('DataSharingService', () => {
  let service: DataSharingService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [],
    });
    service = TestBed.inject(DataSharingService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('showModal', () => {
    const spy = spyOn(service.showModalSubject, 'next');

    service.showModal();

    expect(spy).toHaveBeenCalledTimes(0);
  });

  it('showModal', () => {
    const spy = spyOn(service.showModalSubject, 'next');
    service.showModalSubject.subscribe(() => {});

    service.showModal();

    expect(spy).toHaveBeenCalledTimes(1);
  });
});
