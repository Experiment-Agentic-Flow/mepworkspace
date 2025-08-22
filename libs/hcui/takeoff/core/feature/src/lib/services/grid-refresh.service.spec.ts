import { TestBed } from '@angular/core/testing';
import { GridRefreshService } from './grid-refresh.service';

describe('GridRefreshService', () => {
  let service: GridRefreshService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [GridRefreshService],
    });
    service = TestBed.inject(GridRefreshService);
    jest.useFakeTimers(); // Use fake timers for testing time-based functionality
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should update trigger value when refresh is triggered', () => {
    // Initial value should be null
    const initialValue = service.getGridRefreshTrigger()();
    expect(initialValue).toBeNull();

    // First trigger
    service.triggerGridRefreshWithoutDataReload();
    const firstTriggerValue = service.getGridRefreshTrigger()();
    expect(firstTriggerValue).toBe(1);

    // Second trigger
    service.triggerGridRefreshWithoutDataReload();
    const secondTriggerValue = service.getGridRefreshTrigger()();
    expect(secondTriggerValue).toBe(2);

    // Third trigger
    service.triggerGridRefreshWithoutDataReload();
    const thirdTriggerValue = service.getGridRefreshTrigger()();
    expect(thirdTriggerValue).toBe(3);
  });

  it('should return a readonly signal', () => {
    // Get the signal
    const signal = service.getGridRefreshTrigger();

    // Verify it's a signal (can be read with function call syntax)
    expect(typeof signal).toBe('function');

    // Verify the initial value
    expect(signal()).toBeNull();

    // Trigger a refresh and verify the value updates
    service.triggerGridRefreshWithoutDataReload();
    expect(signal()).toBe(1);
  });
});
