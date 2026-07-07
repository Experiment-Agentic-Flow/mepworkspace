import { TestBed } from '@angular/core/testing';
import { ShopMeasurementPreferencesService } from './shop-measurement-preferences.service';
import { ShopSessionService } from './shop-session.service';

describe('ShopMeasurementPreferencesService', () => {
  let service: ShopMeasurementPreferencesService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        ShopMeasurementPreferencesService,
        {
          provide: ShopSessionService,
          useValue: {
            activeSession: () => ({ workerId: 'worker-1' }),
          },
        },
      ],
    });
    service = TestBed.inject(ShopMeasurementPreferencesService);
  });

  it('should persist toggle state per worker', () => {
    service.toggleMeasurements();
    expect(service.showMeasurements()).toBe(true);

    const stored = localStorage.getItem('fabui-shop-measurement-prefs-worker-1');
    expect(stored).toContain('"showMeasurements":true');
  });

  it('should restore persisted preferences for active worker', () => {
    localStorage.setItem(
      'fabui-shop-measurement-prefs-worker-1',
      JSON.stringify({ showMeasurements: false, showBoundingBox: true, showGhosting: true })
    );

    service.restoreForActiveWorker();

    expect(service.showBoundingBox()).toBe(true);
    expect(service.showGhosting()).toBe(true);
  });
});
