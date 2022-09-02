import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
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
      id: 'configId',
      content: 'content',
      type: 'type',
      icon: 'icon',
      okBtnText: 'okText',
      cancelBtnText: 'cancelText'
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
      
      expect(cancelClickSpy).toHaveBeenCalled();
      expect((buttonElement as HTMLElement).innerHTML.trim()).toBe(mockConfig.cancelBtnText);
    });

    it('should emit a snackbar cancel event when called', () => {
      const cancelEmitSpy = spyOn(component.snackbarCancel, 'emit');

      component.onCancelClicked();
      
      expect(cancelEmitSpy).toHaveBeenCalled();
    });
  });

  describe('onOkClicked', () => {
    it('should be called when ok button is clicked', () => {
      const okClickSpy = spyOn(component, 'onOkClicked');
      const buttonElement = fixture.debugElement.query(By.css('#snackbarOkButton')).nativeElement;

      buttonElement.click();
      
      expect(okClickSpy).toHaveBeenCalled();
      expect((buttonElement as HTMLElement).innerHTML.trim()).toBe(mockConfig.okBtnText);
    });

    it('should emit a snackbar ok event when called', () => {
      const okEmitSpy = spyOn(component.snackbarOk, 'emit');

      component.onOkClicked();
      
      expect(okEmitSpy).toHaveBeenCalled();
    });
  });

  describe('snackBar id value', () => {
    it('should use the config id as part of the DOM id', () => {
      const snackDiv = fixture.debugElement.query(By.css('#configIdSnackbar')).nativeElement;

      expect((snackDiv as HTMLElement).id).toBe('configIdSnackbar');
    });
  });
});
