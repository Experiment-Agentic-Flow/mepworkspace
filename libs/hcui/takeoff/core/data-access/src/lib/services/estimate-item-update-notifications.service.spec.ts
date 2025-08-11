import { TestBed } from '@angular/core/testing';
import { EstimateItemUpdateNotificationsService } from './estimate-item-update-notifications.service';

describe('EstimateItemUpdateNotificationsService', () => {
  let service: EstimateItemUpdateNotificationsService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [EstimateItemUpdateNotificationsService],
    });
    service = TestBed.inject(EstimateItemUpdateNotificationsService);
    jest.useFakeTimers(); // Use fake timers for testing time-based functionality
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
  
  it('should update timestamp when notified multiple times', () => {
    // First notification
    service.notifyEstimateItemUpdate();
    const firstTimestamp = service.getEstimateItemUpdates()();
    
    // Advance timer by 10ms
    jest.advanceTimersByTime(10);
    
    // Second notification
    service.notifyEstimateItemUpdate();
    const secondTimestamp = service.getEstimateItemUpdates()();
    
    // Timestamps should be different
    expect(secondTimestamp).not.toEqual(firstTimestamp);
    expect(secondTimestamp).toBeGreaterThan(firstTimestamp as number);
  });

});
