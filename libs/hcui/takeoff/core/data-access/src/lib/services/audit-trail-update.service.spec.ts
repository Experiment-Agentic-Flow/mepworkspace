import { TestBed } from '@angular/core/testing';
import { AuditTrailUpdateService } from './audit-trail-update.service';
import { skip } from 'rxjs/operators';

describe('AuditTrailUpdateService', () => {
  let service: AuditTrailUpdateService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AuditTrailUpdateService],
    });
    service = TestBed.inject(AuditTrailUpdateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should emit when an estimate item is updated', (done) => {
    //const testItemId = 'test-item-id';

    service
      .getEstimateItemUpdates()
      .pipe(skip(1))
      .subscribe((update) => {
        expect(update).toBeTruthy();
        //expect(update?.itemId).toEqual(testItemId);
        done();
      });

    service.notifyEstimateItemUpdate();
  });
  
});
