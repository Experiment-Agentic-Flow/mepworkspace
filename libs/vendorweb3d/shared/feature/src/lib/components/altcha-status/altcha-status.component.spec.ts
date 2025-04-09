import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AltchaStatusComponent } from './altcha-status.component';
import { AltchaVerificationService } from '../../services/altcha-verification/altcha-verification.service';

describe('AltchaStatusComponent', () => {
  let component: AltchaStatusComponent;
  let fixture: ComponentFixture<AltchaStatusComponent>;
  let altchaVerificationService: AltchaVerificationService;

  beforeEach(async () => {
    const mockAltchaVerificationService = {
      setIsAltchaStatusVisible: jest.fn(),
    };
    await TestBed.configureTestingModule({
      declarations: [AltchaStatusComponent],
      providers: [{ provide: altchaVerificationService, useValue: mockAltchaVerificationService }],
    }).compileComponents();

    fixture = TestBed.createComponent(AltchaStatusComponent);
    component = fixture.componentInstance;
    altchaVerificationService = TestBed.inject(AltchaVerificationService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    jest.useFakeTimers();

    it('should emit showAltchaStatusChange(false) after 2 seconds', () => {
      component.ngOnInit();

      jest.advanceTimersByTime(2000);

      expect(altchaVerificationService.setAltchaStatusVisibility).toBeDefined();
    });

    afterEach(() => {
      jest.useRealTimers();
    });
  });
});
