import { TestBed } from '@angular/core/testing';
import { EstimateItemUpdateNotificationsService } from './estimate-item-update-notifications.service';
import { skip } from 'rxjs/operators';

describe('EstimateItemUpdateNotificationsService', () => {
  let service: EstimateItemUpdateNotificationsService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [EstimateItemUpdateNotificationsService],
    });
    service = TestBed.inject(EstimateItemUpdateNotificationsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should emit when an estimate item is updated', (done) => {
    service
      .getEstimateItemUpdates()
      .pipe(skip(1))
      .subscribe((update) => {
        expect(update).toBeTruthy();
        done();
      });

    service.notifyEstimateItemUpdate();
  });
});
