import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ConfirmationPopupComponent } from './confirmation-popup.component';

describe('ConfirmationPopupComponent', () => {
  let component: ConfirmationPopupComponent;
  let fixture: ComponentFixture<ConfirmationPopupComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ConfirmationPopupComponent ],
      imports: []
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
