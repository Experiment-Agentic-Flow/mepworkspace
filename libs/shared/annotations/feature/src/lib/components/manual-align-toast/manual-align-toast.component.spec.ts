import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManualAlignToastComponent } from './manual-align-toast.component';

describe('ManualAlignToastComponent', () => {
  let component: ManualAlignToastComponent;
  let fixture: ComponentFixture<ManualAlignToastComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ManualAlignToastComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ManualAlignToastComponent);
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

  describe('onActivateStep2', () => {
    it('should emit an activateStep2 event', () => {
      const activateSpy = spyOn(component.activateStep2, 'emit');
      component.onActivateStep2();
      expect(activateSpy).toHaveBeenCalled();
    });
  });
});
