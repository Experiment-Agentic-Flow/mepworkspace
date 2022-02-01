import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { BeginManualAlignToastComponent } from './begin-manual-align-toast.component';

describe('BeginManualAlignToastComponent', () => {
  let component: BeginManualAlignToastComponent;
  let fixture: ComponentFixture<BeginManualAlignToastComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BeginManualAlignToastComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BeginManualAlignToastComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onClickCancel', () => {
    it('should emit a cancel event', () => {
      const cancelSpy = spyOn(component.manualAlignToastCancelled, 'emit');
      component.onClickCancel();
      expect(cancelSpy).toHaveBeenCalled();
    });
  });

  describe('Enabling Next Button', () => {
    it('enableNextBtn input should set _enableNextBtn', waitForAsync(() => {
      component.enableNextBtn = true;
      expect(component._enableNextBtn).toBeTruthy();
    }));
  });
});
