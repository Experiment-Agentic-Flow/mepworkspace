import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReportFittingIssuesPopupFormComponent } from './report-fitting-issues-popup-form.component';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { ReactiveFormsModule } from '@angular/forms';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('ReportFittingIssuesPopupFormComponent', () => {
  let component: ReportFittingIssuesPopupFormComponent;
  let fixture: ComponentFixture<ReportFittingIssuesPopupFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ReportFittingIssuesPopupFormComponent],
      providers: [{ provide: ENVIRONMENT_TYPE, useValue: 'dev' }],
      imports: [ReactiveFormsModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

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
});
