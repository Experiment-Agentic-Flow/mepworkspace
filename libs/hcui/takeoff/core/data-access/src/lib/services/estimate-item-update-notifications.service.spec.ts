import { TestBed } from '@angular/core/testing';
import { EstimateItemUpdateNotificationsService } from './estimate-item-update-notifications.service';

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

  it('should notify estimate item update', () => {
    // Arrange
    const notificationSpy = jest.fn();
    service.getEstimateItemUpdates$().subscribe(notificationSpy);

    // Act
    service.notifyEstimateItemUpdate();

    // Assert
    expect(notificationSpy).toHaveBeenCalledTimes(1);
  });

  it('should notify multiple subscribers when an update occurs', () => {
    // Arrange
    const subscriber1 = jest.fn();
    const subscriber2 = jest.fn();

    service.getEstimateItemUpdates$().subscribe(subscriber1);
    service.getEstimateItemUpdates$().subscribe(subscriber2);

    // Act
    service.notifyEstimateItemUpdate();

    // Assert
    expect(subscriber1).toHaveBeenCalledTimes(1);
    expect(subscriber2).toHaveBeenCalledTimes(1);
  });

  it('should not notify unsubscribed observers', () => {
    // Arrange
    const notificationSpy = jest.fn();
    const subscription = service.getEstimateItemUpdates$().subscribe(notificationSpy);

    // Act - unsubscribe before notification
    subscription.unsubscribe();
    service.notifyEstimateItemUpdate();

    // Assert
    expect(notificationSpy).not.toHaveBeenCalled();
  });

  it('should allow multiple notifications to be sent', () => {
    // Arrange
    const notificationSpy = jest.fn();
    service.getEstimateItemUpdates$().subscribe(notificationSpy);

    // Act
    service.notifyEstimateItemUpdate();
    service.notifyEstimateItemUpdate();
    service.notifyEstimateItemUpdate();

    // Assert
    expect(notificationSpy).toHaveBeenCalledTimes(3);
  });
});
