import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ConfirmationPopupComponent } from './confirmation-popup.component';
import { NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('ConfirmationPopupComponent', () => {
  let component: ConfirmationPopupComponent;
  let fixture: ComponentFixture<ConfirmationPopupComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ConfirmationPopupComponent ],
      imports: [],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ConfirmationPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('OnCancelBtnClick', () => {
    it('should call method OnCancelBtnClick', () => {
      const cancelSpy = spyOn(component.cancel, 'emit');
      component.OnCancelBtnClick();

      expect(cancelSpy).toHaveBeenCalled();
    });
  });

  describe('onConfirmBtnClick', () => {
    it('should call method onConfirmBtnClick', () => {
      const confirmSpy = spyOn(component.confirm, 'emit');
      component.onConfirmBtnClick();

      expect(confirmSpy).toHaveBeenCalled();
    });
  });
});
