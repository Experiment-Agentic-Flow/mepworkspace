import { TestBed } from '@angular/core/testing';

import { RootpathService } from './rootPath.service';

describe('RootpathService', () => {
  let service: RootpathService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RootpathService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
