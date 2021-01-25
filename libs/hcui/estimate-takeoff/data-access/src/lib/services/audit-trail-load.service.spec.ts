import { TestBed } from '@angular/core/testing';

import { AuditTrailLoadService } from './audit-trail-load.service';

describe('AuditTrailLoadService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: AuditTrailLoadService = TestBed.inject(AuditTrailLoadService);
    expect(service).toBeTruthy();
  });

  it('getLoadFunction() should return undefined', () => {
    const service: AuditTrailLoadService = TestBed.inject(AuditTrailLoadService);
    expect(service.getLoadFunction()).toBeUndefined();
  });
});
