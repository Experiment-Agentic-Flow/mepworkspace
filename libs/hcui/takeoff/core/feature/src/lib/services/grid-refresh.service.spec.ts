import { TestBed } from '@angular/core/testing';
import { GridRefreshService } from './grid-refresh.service';

describe('GridRefreshService', () => {
  let service: GridRefreshService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [GridRefreshService],
    });
    service = TestBed.inject(GridRefreshService);
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should update trigger value when refresh is triggered', () => {
    // Arrange
    const initialSignal = service.getGridRefreshTrigger();

    // Act & Assert
    expect(initialSignal()).toBeNull();

    service.triggerGridRefreshWithoutDataReload();
    expect(initialSignal()).toBe(1);

    service.triggerGridRefreshWithoutDataReload();
    expect(initialSignal()).toBe(2);

    service.triggerGridRefreshWithoutDataReload();
    expect(initialSignal()).toBe(3);
  });

  it('should return a readonly signal', () => {
    // Arrange
    const signal = service.getGridRefreshTrigger();

    // Act & Assert
    expect(typeof signal).toBe('function');
    expect(signal()).toBeNull();

    service.triggerGridRefreshWithoutDataReload();
    expect(signal()).toBe(1);
  });
});
