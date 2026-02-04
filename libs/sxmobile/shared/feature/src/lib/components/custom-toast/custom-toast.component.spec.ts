import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CustomToastComponent } from './custom-toast.component';
import { CustomToastConfig, CustomToastTypesEnum } from '@hcworkspace/sxmobile/shared/model';
import { NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('CustomToastComponent', () => {
  let component: CustomToastComponent;
  let fixture: ComponentFixture<CustomToastComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CustomToastComponent],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CustomToastComponent);
    component = fixture.componentInstance;
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should show toast and set config when showToast is called', () => {
    const config: CustomToastConfig = {
      message: 'Test Message',
      duration: 1000,
      customType: CustomToastTypesEnum.CustomSuccess,
    };

    component.showToast(config);
    fixture.detectChanges();

    expect(component.isVisible).toBe(true);
    expect(component.config).toEqual(config);
  });

  it('should hide toast when hideToast is called', () => {
    component.isVisible = true;
    component.hideToast();
    fixture.detectChanges();

    expect(component.isVisible).toBe(false);
  });

  it('should call actionButton callback when handleAction is called', () => {
    const callbackMock = jest.fn();

    component.config = {
      message: 'Test',
      customType: CustomToastTypesEnum.CustomSuccess,
      duration: 1000,
      actionButton: {
        text: 'Review',
        callback: callbackMock,
      },
    };

    component.handleAction();
    fixture.detectChanges();

    expect(callbackMock).toHaveBeenCalled();
  });

  it('should not throw error if handleAction is called without callback', () => {
    component.config = {
      message: 'Test',
      customType: CustomToastTypesEnum.CustomWarning,
      duration: 1000,
    };

    expect(() => component.handleAction()).not.toThrow();
  });

  it('should hide toast and call closeActionCallback when handleClose is called', () => {
    const closeCallbackMock = jest.fn();
    component.config = {
      message: 'Test',
      duration: 1000,
      customType: CustomToastTypesEnum.CustomError,
      closeActionCallback: closeCallbackMock,
    };

    component.isVisible = true;
    component.handleClose();

    fixture.detectChanges();

    expect(component.isVisible).toBe(false);
    expect(closeCallbackMock).toHaveBeenCalled();
  });

  it('should not throw error if handleClose is called without closeActionCallback', () => {
    component.config = {
      message: 'Test',
      customType: CustomToastTypesEnum.CustomWarning,
      duration: 1000,
    };

    expect(() => component.handleClose()).not.toThrow();
  });
});
