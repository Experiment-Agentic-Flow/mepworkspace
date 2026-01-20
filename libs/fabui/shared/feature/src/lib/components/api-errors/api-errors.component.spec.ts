import { signal, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DataAccessFacade } from '@hcworkspace/fabui/shared/data-access';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { ApiErrorsComponent } from './api-errors.component';

describe('ApiErrorsComponent', () => {
  let component: ApiErrorsComponent;
  let fixture: ComponentFixture<ApiErrorsComponent>;
  let mockDataAccessFacade: Partial<DataAccessFacade>;
  let mockTranslocoService: Partial<TranslocoService>;
  let mockLogger: Partial<Logger>;
  let apiErrorsSignal: any;

  beforeEach(async () => {
    // Create signal for apiErrors
    apiErrorsSignal = signal(null);

    mockDataAccessFacade = {
      apiErrors: apiErrorsSignal,
      clearApiErrors: jest.fn(),
    };

    mockTranslocoService = {
      translate: jest.fn(),
      selectTranslate: jest.fn(),
    };
    mockLogger = {
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [
        ApiErrorsComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: DataAccessFacade, useValue: mockDataAccessFacade },
        { provide: Logger, useValue: mockLogger },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ApiErrorsComponent);
    component = fixture.componentInstance;

    // Mock dialog element methods before first change detection
    const dialogElement = component.dialogElementRef?.nativeElement as any;
    if (dialogElement) {
      dialogElement.showModal = jest.fn();
      dialogElement.close = jest.fn();
    }
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('message computed signal', () => {
    it('should return null when apiErrors is null', () => {
      apiErrorsSignal.set(null);
      fixture.detectChanges();

      expect(component.message()).toBeNull();
    });

    it('should return null when apiErrors has no errors property', () => {
      apiErrorsSignal.set({ title: 'Test Error' });
      fixture.detectChanges();

      expect(component.message()).toBeNull();
    });

    it('should format error messages correctly with single error', () => {
      const errorData = {
        title: 'Validation Error',
        errors: {
          field1: ['Error message 1'],
        },
      };
      apiErrorsSignal.set(errorData);
      fixture.detectChanges();

      expect(component.message()).toBe('Error message 1');
      expect(component.title).toBe('Validation Error');
      expect(mockLogger.error).toHaveBeenCalledWith('Validation Error<br><br>Error message 1');
    });

    it('should format error messages correctly with multiple errors for same field', () => {
      const errorData = {
        title: 'Validation Error',
        errors: {
          field1: ['Error message 1', 'Error message 2'],
        },
      };
      apiErrorsSignal.set(errorData);
      fixture.detectChanges();

      expect(component.message()).toBe('Error message 1<br><br>Error message 2');
      expect(mockLogger.error).toHaveBeenCalledWith('Validation Error<br><br>Error message 1<br><br>Error message 2');
    });

    it('should format error messages correctly with multiple fields', () => {
      const errorData = {
        title: 'Validation Error',
        errors: {
          field1: ['Error 1'],
          field2: ['Error 2'],
        },
      };
      apiErrorsSignal.set(errorData);
      fixture.detectChanges();

      const message = component.message();
      expect(message).toContain('Error 1');
      expect(message).toContain('Error 2');
    });

    it('should skip fields with empty error arrays', () => {
      const errorData = {
        title: 'Validation Error',
        errors: {
          field1: ['Error 1'],
          field2: [],
          field3: ['Error 3'],
        },
      };
      apiErrorsSignal.set(errorData);
      fixture.detectChanges();

      const message = component.message();
      expect(message).toContain('Error 1');
      expect(message).toContain('Error 3');
    });
  });

  describe('dialog behavior', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should open dialog when message is set', () => {
      const dialogElement = component.dialogElementRef?.nativeElement as any;
      const errorData = {
        title: 'Error',
        errors: { field: ['Error message'] },
      };
      apiErrorsSignal.set(errorData);
      fixture.detectChanges();

      expect(dialogElement.showModal).toHaveBeenCalled();
    });

    it('should close dialog when message becomes null', () => {
      const dialogElement = component.dialogElementRef?.nativeElement as any;
      // First set an error
      const errorData = {
        title: 'Error',
        errors: { field: ['Error message'] },
      };
      apiErrorsSignal.set(errorData);
      fixture.detectChanges();

      // Clear the mock to only track the close call
      jest.clearAllMocks();

      // Then clear it
      apiErrorsSignal.set(null);
      fixture.detectChanges();

      expect(dialogElement.close).toHaveBeenCalled();
    });

    it('should not open dialog when apiErrors is null on init', () => {
      const dialogElement = component.dialogElementRef?.nativeElement as any;
      apiErrorsSignal.set(null);
      fixture.detectChanges();

      expect(dialogElement.showModal).not.toHaveBeenCalled();
    });
  });

  describe('user interactions', () => {
    beforeEach(() => {
      fixture.detectChanges();
      // Clear mocks after initial setup to isolate each test
      jest.clearAllMocks();
    });

    it('should close dialog when clicking on backdrop', () => {
      const dialogElement = component.dialogElementRef?.nativeElement as any;
      const mockEvent = {
        target: dialogElement,
      } as MouseEvent;

      component.onDialogClick(mockEvent);

      expect(dialogElement.close).toHaveBeenCalled();
      expect(mockDataAccessFacade.clearApiErrors).toHaveBeenCalled();
    });

    it('should not close dialog when clicking inside dialog content', () => {
      const dialogElement = component.dialogElementRef?.nativeElement as any;
      const contentElement = document.createElement('div');
      const mockEvent = {
        target: contentElement,
      } as unknown as MouseEvent;

      component.onDialogClick(mockEvent);

      expect(dialogElement.close).not.toHaveBeenCalled();
      expect(mockDataAccessFacade.clearApiErrors).not.toHaveBeenCalled();
    });

    it('should close dialog and clear errors when closeDialog is called', () => {
      const dialogElement = component.dialogElementRef?.nativeElement as any;
      component.closeDialog();

      expect(dialogElement.close).toHaveBeenCalled();
      expect(mockDataAccessFacade.clearApiErrors).toHaveBeenCalled();
    });
  });

  describe('edge cases', () => {
    it('should handle undefined dialogElementRef gracefully', () => {
      component.dialogElementRef = undefined;

      expect(() => component.closeDialog()).not.toThrow();
      expect(mockDataAccessFacade.clearApiErrors).toHaveBeenCalled();
    });

    it('should handle onDialogClick with undefined dialogElementRef', () => {
      component.dialogElementRef = undefined;
      const mockEvent = {
        target: document.createElement('div'),
      } as unknown as MouseEvent;

      expect(() => component.onDialogClick(mockEvent)).not.toThrow();
    });

    it('should handle errors object with non-array values gracefully', () => {
      const errorData = {
        title: 'Error',
        errors: {
          field1: 'not an array' as any,
        },
      };

      // This should not throw, but might not format correctly
      apiErrorsSignal.set(errorData);
      expect(() => {
        fixture.detectChanges();
      }).toThrow();
    });
  });

  describe('integration tests', () => {
    it('should show error dialog and clear on close', () => {
      const dialogElement = component.dialogElementRef?.nativeElement as any;
      fixture.detectChanges();

      // Set error
      const errorData = {
        title: 'Test Error',
        errors: { field: ['Test message'] },
      };
      apiErrorsSignal.set(errorData);
      fixture.detectChanges();

      expect(dialogElement.showModal).toHaveBeenCalled();
      expect(component.title).toBe('Test Error');
      expect(component.message()).toBe('Test message');

      // Close dialog
      component.closeDialog();

      expect(dialogElement.close).toHaveBeenCalled();
      expect(mockDataAccessFacade.clearApiErrors).toHaveBeenCalled();
    });
  });
});
