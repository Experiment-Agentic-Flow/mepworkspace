import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AltchaStatusComponent } from './altcha-status.component';

describe('AltchaStatusComponent', () => {
  let component: AltchaStatusComponent;
  let fixture: ComponentFixture<AltchaStatusComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AltchaStatusComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AltchaStatusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    jest.useFakeTimers();

    it('should emit showAltchaStatusChange(false) after 2 seconds', () => {
      const spy = jest.spyOn(component.showAltchaStatusChange, 'emit');

      component.ngOnInit();

      jest.advanceTimersByTime(2000);

      expect(spy).toHaveBeenCalledWith(false);
    });

    afterEach(() => {
      jest.useRealTimers();
    });
  });
});
