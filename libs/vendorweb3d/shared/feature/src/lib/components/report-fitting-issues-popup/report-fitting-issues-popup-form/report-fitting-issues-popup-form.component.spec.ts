import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReportFittingIssuesPopupFormComponent } from './report-fitting-issues-popup-form.component';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { ReactiveFormsModule } from '@angular/forms';
import { CUSTOM_ELEMENTS_SCHEMA, ElementRef, provideZoneChangeDetection } from '@angular/core';
import { Vendorweb3dFittingIssuesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';
import { MockService } from 'ng-mocks';

describe('ReportFittingIssuesPopupFormComponent', () => {
  let component: ReportFittingIssuesPopupFormComponent;
  let fixture: ComponentFixture<ReportFittingIssuesPopupFormComponent>;
  let fittingIssuesFacade: Vendorweb3dFittingIssuesFacade;

  beforeEach(async () => {
    const fittingIssuesFacadeMock = MockService(Vendorweb3dFittingIssuesFacade, {
      reportFittingIssue: jest.fn(),
    });

    await TestBed.configureTestingModule({
      declarations: [ReportFittingIssuesPopupFormComponent],
      providers: [
        { provide: ENVIRONMENT_TYPE, useValue: 'dev' },
        { provide: Vendorweb3dFittingIssuesFacade, useValue: fittingIssuesFacadeMock },
        provideZoneChangeDetection(),
      ],
      imports: [ReactiveFormsModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fittingIssuesFacade = TestBed.inject(Vendorweb3dFittingIssuesFacade);
    fixture = TestBed.createComponent(ReportFittingIssuesPopupFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize the form', () => {
    expect(component.reportFittingIssueForm).toBeDefined();
  });

  it('should set challenge value when onAltchaComplete is called with verified state', () => {
    const event = new CustomEvent('altchaComplete', {
      detail: { state: 'verified', payload: 'test-payload' },
      bubbles: true,
      cancelable: true,
    });
    component.onAltchaComplete(event);
    expect(component.reportFittingIssueForm.value.challenge).toBe('test-payload');
  });

  it('should not set challenge value when onAltchaComplete is called with non-verified state', () => {
    const event = new CustomEvent('altchaComplete', {
      detail: { state: 'not-verified', payload: 'test-payload' },
      bubbles: true,
      cancelable: true,
    });
    component.onAltchaComplete(event);
    expect(component.reportFittingIssueForm.value.challenge).toBeNull();
  });

  it('should return false if no file is selected', () => {
    component.selectedFile = undefined;
    expect(component.isFileTooLarge).toBe(false);
  });

  it('should return false if file size is less than or equal to 2MB', () => {
    const smallFile = new File(['a'.repeat(2 * 1024 * 1024)], 'test.pdf');
    component.selectedFile = smallFile;
    expect(component.isFileTooLarge).toBe(false);
  });

  it('should return true if file size is greater than 2MB', () => {
    const largeFile = new File(['a'.repeat(2 * 1024 * 1024 + 1)], 'test.pdf');
    component.selectedFile = largeFile;
    expect(component.isFileTooLarge).toBe(true);
  });

  describe('cancelAction', () => {
    it('should emit cancel event', () => {
      const spy = jest.spyOn(component.cancel, 'emit');
      component.cancelAction();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('onFileSelected', () => {
    it('should set selectedFile when a file is selected', () => {
      const mockFile = new File(['test'], 'file.pdf', { type: 'application/pdf' });
      const event = {
        target: {
          files: [mockFile],
        },
      } as unknown as Event;

      component.onFileSelected(event);
      expect(component.selectedFile).toBe(mockFile);
    });

    it('should not set selectedFile if no file is selected', () => {
      const event = {
        target: {
          files: [],
        },
      } as unknown as Event;

      component.selectedFile = new File(['test'], 'file.pdf');
      component.onFileSelected(event);
      expect(component.selectedFile).not.toBeNull();
    });
  });

  describe('removeFile', () => {
    it('should set selectedFile to null', () => {
      component.selectedFile = new File(['test'], 'file.pdf');
      component.removeFile();
      expect(component.selectedFile).toBeNull();
    });
  });

  describe('onSubmit()', () => {
    it('should call reportFittingIssue with correct formData', () => {
      component.reportFittingIssueForm.setValue({
        issueTypes: ['Other'],
        description: 'description',
        challenge: 'test-challenge',
      });

      component.reportFittingIssueProductInfo = {
        productId: 123,
        fileType: 'itm',
        fileName: 'test.itm',
        applicationVersion: null,
      };

      component.selectedFile = new File(['test'], 'test.pdf');
      const expectedFile = new File(['test'], 'test.pdf');
      component.selectedFile = expectedFile;
      component.reportFittingIssueForm.patchValue({
        applicationVersion: null,
      });
      component.onSubmit();

      const reportFittingIssueMock = fittingIssuesFacade.reportFittingIssue as jest.Mock;

      expect(reportFittingIssueMock).toHaveBeenCalled();
      const formData = reportFittingIssueMock.mock.calls[0][0];

      expect(formData.get('ProductId')).toBe('123');
      expect(formData.get('FileType')).toBe('itm');
      expect(formData.get('IssueTypes')).toBe('Other');
      expect(formData.get('Description')).toBe('description');
      expect(formData.get('Challenge')).toBe('test-challenge');
      expect(formData.get('ApplicationVersion')).toBe(null);
      expect(formData.get('Attachment')).toBeInstanceOf(File);
    });
  });

  describe('onUploadClick()', () => {
    it('should add cancel event listener and trigger file input click', () => {
      component.fileInput = {
        nativeElement: {
          click: jest.fn(),
        },
      } as unknown as ElementRef<HTMLInputElement>;

      const addEventListenerMock = jest.fn();
      const clickMock = component.fileInput.nativeElement.click;

      const mockInputEl = {
        addEventListener: addEventListenerMock,
      };
      jest.spyOn(document, 'getElementById').mockReturnValue(mockInputEl as any);

      component.onUploadClick();

      expect(document.getElementById).toHaveBeenCalledWith('input');
      expect(addEventListenerMock).toHaveBeenCalledWith('cancel', expect.any(Function));
      expect(clickMock).toHaveBeenCalled();
    });

    it('should append ApplicationVersion to formData if applicationVersion is present', () => {
      component.reportFittingIssueForm.setValue({
        issueTypes: ['Other'],
        description: 'desc',
        challenge: 'challenge',
      });

      component.reportFittingIssueProductInfo = {
        productId: 123,
        fileType: 'itm',
        fileName: 'test',
        applicationVersion: 2024,
      };

      component.selectedFile = new File(['test'], 'test.pdf');
      component.onSubmit();

      const reportFittingIssueMock = fittingIssuesFacade.reportFittingIssue as jest.Mock;
      const formData = reportFittingIssueMock.mock.calls[0][0];

      expect(formData.get('ApplicationVersion')).toBe('2024');
    });
  });
});
