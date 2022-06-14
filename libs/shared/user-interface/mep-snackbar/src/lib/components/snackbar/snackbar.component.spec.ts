import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { SnackbarEvents } from '../../models/snackbar-events.enum';
import { SnackbarComponent } from './snackbar.component';

describe('SnackbarComponent', () => {
  let component: SnackbarComponent;
  let fixture: ComponentFixture<SnackbarComponent>;

  let mockConfig: any;
  
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SnackbarComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    mockConfig = {
      id: 'id',
      content: 'content',
      type: 'type',
      icon: 'icon',
      okBtn: { 
        type: 'okType', 
        text: 'okText'
      },
      cancelBtn: { 
        type: 'cancelType',
        text: 'cancelText'
      }
    };

    fixture = TestBed.createComponent(SnackbarComponent);
    component = fixture.componentInstance;
    component.config = mockConfig;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onCancelClicked', () => {
    it('should be called when cancel button is clicked', () => {
      const cancelClickSpy = spyOn(component, 'onCancelClicked');
      const buttonElement = fixture.debugElement.query(By.css('#snackbarCancelButton')).nativeElement;

      buttonElement.click();
      
      expect(cancelClickSpy).toHaveBeenCalledWith(mockConfig.cancelBtn.type);
      expect((buttonElement as HTMLElement).innerHTML.trim()).toBe(mockConfig.cancelBtn.text);
    });

    it('should emit a snackbar cancel event when called', () => {
      const fakeEvent = SnackbarEvents.LinkedViewNextStepCancel;
      const cancelEmitSpy = spyOn(component.snackbarCancel, 'emit');

      component.onCancelClicked(fakeEvent);
      
      expect(cancelEmitSpy).toHaveBeenCalledWith(fakeEvent);
    });
  });

  describe('onOkClicked', () => {
    it('should be called when ok button is clicked', () => {
      const okClickSpy = spyOn(component, 'onOkClicked');
      const buttonElement = fixture.debugElement.query(By.css('#snackbarOkButton')).nativeElement;

      buttonElement.click();
      
      expect(okClickSpy).toHaveBeenCalledWith(mockConfig.okBtn.type);
      expect((buttonElement as HTMLElement).innerHTML.trim()).toBe(mockConfig.okBtn.text);
    });

    it('should emit a snackbar ok event when called', () => {
      const fakeEvent = SnackbarEvents.ManualAlignStepTwoOk;
      const okEmitSpy = spyOn(component.snackbarOk, 'emit');

      component.onOkClicked(fakeEvent);
      
      expect(okEmitSpy).toHaveBeenCalledWith(fakeEvent);
    });
  });
});
