import { TestBed } from '@angular/core/testing';
import { AltchaVerificationService } from './altcha-verification.service';
import { AltchaState } from '@hcworkspace/vendorweb3d/shared/model';

describe('AltchaVerificationService', () => {
  let service: AltchaVerificationService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AltchaVerificationService],
    });

    service = TestBed.inject(AltchaVerificationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should initialize status with null', () => {
    service.status.subscribe((state) => {
      expect(state).toBeNull();
    });
  });

  it('should initialize altchaStatusVisibility with default values', () => {
    service.altchaStatusVisibility.subscribe((visibility) => {
      expect(visibility).toEqual({
        isVisible: false,
        screenType: '',
      });
    });
  });

  it('should update altchaStatusVisibility correctly', () => {
    const mockVisibility = {
      isVisible: true,
      screenType: 'ProductView',
    };

    service.setAltchaStatusVisibility(mockVisibility.isVisible, mockVisibility.screenType);

    service.altchaStatusVisibility.subscribe((visibility) => {
      expect(visibility).toEqual(mockVisibility);
    });
  });
});
