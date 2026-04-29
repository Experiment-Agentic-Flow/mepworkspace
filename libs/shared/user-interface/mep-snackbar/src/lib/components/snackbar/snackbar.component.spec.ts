import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { SnackbarComponent } from './snackbar.component';

describe('SnackbarComponent', () => {
  let component: SnackbarComponent;
  let fixture: ComponentFixture<SnackbarComponent>;

  let mockConfig: any;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SnackbarComponent],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    mockConfig = {
      id: 'configId',
      content: 'content',
      type: 'type',
      icon: 'icon',
      okBtnText: 'okText',
      cancelBtnText: 'cancelText',
    };

    fixture = TestBed.createComponent(SnackbarComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('config', mockConfig);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onCancelClicked', () => {
    it('should be called when cancel button is clicked', () => {
      const cancelClickSpy = jest.spyOn(component, 'onCancelClicked');
      const buttonElement = fixture.debugElement.query(By.css('#snackbarCancelButton')).nativeElement;

      buttonElement.click();

      expect(cancelClickSpy).toHaveBeenCalled();
      expect((buttonElement as HTMLElement).innerHTML.trim()).toBe(mockConfig.cancelBtnText);
    });

    it('should emit a snackbar cancel event when called', () => {
      const cancelEmitSpy = jest.spyOn(component.snackbarCancel, 'emit');

      component.onCancelClicked();

      expect(cancelEmitSpy).toHaveBeenCalled();
    });
  });

  describe('onOkClicked', () => {
    it('should be called when ok button is clicked', () => {
      const okClickSpy = jest.spyOn(component, 'onOkClicked');
      const buttonElement = fixture.debugElement.query(By.css('#snackbarOkButton')).nativeElement;

      buttonElement.click();

      expect(okClickSpy).toHaveBeenCalled();
      expect((buttonElement as HTMLElement).innerHTML.trim()).toBe(mockConfig.okBtnText);
    });

    it('should emit a snackbar ok event when called', () => {
      const okEmitSpy = jest.spyOn(component.snackbarOk, 'emit');

      component.onOkClicked();

      expect(okEmitSpy).toHaveBeenCalled();
    });
  });

  describe('showCloseBtn', () => {
    it('should show the close button when true', () => {
      expect(fixture.debugElement.query(By.css('.snack-close-button'))).toBeNull();

      fixture.componentRef.setInput('config', { ...mockConfig, showCloseBtn: true });
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('.snack-close-button'))).not.toBeNull();
    });

    it('should hide the close button when false', () => {
      fixture.componentRef.setInput('config', { ...mockConfig, showCloseBtn: true });
      fixture.detectChanges();
      expect(fixture.debugElement.query(By.css('.snack-close-button'))).not.toBeNull();

      fixture.componentRef.setInput('config', { ...mockConfig, showCloseBtn: false });
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('.snack-close-button'))).toBeNull();
    });
  });

  describe('onCloseClicked', () => {
    it('should be called when the close button is clicked', () => {
      jest.spyOn(component, 'onCloseClicked').mockImplementation();
      fixture.componentRef.setInput('config', { ...mockConfig, showCloseBtn: true });
      fixture.detectChanges();

      const buttonElement = fixture.debugElement.query(By.css('.snack-close-button')).nativeElement;

      buttonElement.click();

      expect(component.onCloseClicked).toHaveBeenCalled();
    });

    it('should emit a snackbar close event when called', () => {
      jest.spyOn(component.snackbarClose, 'emit').mockImplementation();

      component.onCloseClicked();

      expect(component.snackbarClose.emit).toHaveBeenCalled();
    });
  });

  describe('snackBar id value', () => {
    it('should use the config id as part of the DOM id', () => {
      const snackDiv = fixture.debugElement.query(By.css('#configIdSnackbar')).nativeElement;

      expect((snackDiv as HTMLElement).id).toBe('configIdSnackbar');
    });
  });
});
