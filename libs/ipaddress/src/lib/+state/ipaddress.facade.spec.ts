import { TestBed } from '@angular/core/testing';

import { IpAddressFacade } from './ipaddress.facade';

describe('IpAddressFacade', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: IpAddressFacade = TestBed.get(IpAddressFacade);
    expect(service).toBeTruthy();
  });
});
