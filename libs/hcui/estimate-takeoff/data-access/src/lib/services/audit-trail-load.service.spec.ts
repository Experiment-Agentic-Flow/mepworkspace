import { TestBed } from '@angular/core/testing';
import { AuditTrailLoadService } from './audit-trail-load.service';

describe('AuditTrailLoadService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: AuditTrailLoadService = TestBed.inject(AuditTrailLoadService);
    expect(service).toBeTruthy();
  });

  it('should get the load function for the audit trail grid', () => {
    const service: AuditTrailLoadService = TestBed.inject(AuditTrailLoadService);

    expect(service.getLoadFunction()).toEqual(undefined);
  });
});
