import { TestBed } from '@angular/core/testing';

import { StateRestoreService } from './state-restore.service'

describe('StateRestoreService', () => {
  let service: StateRestoreService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(StateRestoreService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
