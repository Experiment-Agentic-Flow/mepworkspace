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

  it('should update status correctly', () => {
    const newState: AltchaState = AltchaState.VERIFIED;

    service.setStatus(newState);

    service.status.subscribe((state) => {
      expect(state).toBe(newState);
    });
  });
});
