import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { FeatureSnackbarComponent } from './feature-snackbar.component';

describe('FeatureSnackbarComponent', () => {
  let component: FeatureSnackbarComponent;
  let fixture: ComponentFixture<FeatureSnackbarComponent>;

  let mockConfig: any;
  
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FeatureSnackbarComponent ],
      providers: [
        provideZoneChangeDetection()
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    mockConfig = {
      id: 'configId',
      type: 'type',
      icon: 'icon',
      okBtnText: 'okText',
      label: 'label'
    };

    fixture = TestBed.createComponent(FeatureSnackbarComponent);
    component = fixture.componentInstance;
    component.config = mockConfig;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onCancelClicked', () => {
    it('should be called when cancel button is clicked', () => {
      const cancelClickSpy = jest.spyOn(component, 'onCancelClicked');
      const buttonElement = fixture.debugElement.query(By.css('#featureSnackbarCancelButton')).nativeElement;

      buttonElement.click();
      
      expect(cancelClickSpy).toHaveBeenCalled();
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
      const buttonElement = fixture.debugElement.query(By.css('#featureSnackbarOkButton')).nativeElement;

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

  describe('snackBar id value', () => {
    it('should use the config id as part of the DOM id', () => {
      const snackDiv = fixture.debugElement.query(By.css('#configIdSnackbar')).nativeElement;

      expect((snackDiv as HTMLElement).id).toBe('configIdSnackbar');
    });
  });
});
