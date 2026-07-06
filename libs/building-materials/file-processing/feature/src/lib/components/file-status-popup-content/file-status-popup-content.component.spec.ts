import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  FILE_JOB_STEP_NAME_LABEL,
  FILE_JOB_STEP_STATUS_ICON,
  FILE_JOB_STEP_STATUS_LABEL,
  FileJob,
  FileJobPriority,
  FileJobStatus,
  FileJobStepName,
  FileJobStepStatus,
  ProcessingStep,
} from '@hcworkspace/building-materials/file-processing/model';
import { FileStatusPopupContentComponent } from './file-status-popup-content.component';
import { FileProcessingNavigationService } from '../../services/file-processing-navigation.service';
import { Router } from '@angular/router';

describe('FileStatusPopupContentComponent', () => {
  let component: FileStatusPopupContentComponent;
  let fixture: ComponentFixture<FileStatusPopupContentComponent>;

  const routerMock: Partial<Router> = {
    navigateByUrl: jest.fn(),
    url: '/file-processing/file-1/mapping',
  };

  const makeFile = (overrides: Partial<FileJob> = {}): FileJob =>
    ({
      fileId: 'file-1',
      fileNo: 1,
      fileName: 'file.csv',
      manufacturerName: 'Acme',
      status: FileJobStatus.InProgress,
      activeStep: FileJobStepName.Mapping,
      steps: [
        { name: FileJobStepName.Ingestion, status: FileJobStepStatus.Completed },
        { name: FileJobStepName.Mapping, status: FileJobStepStatus.InProgress },
      ],
      priority: FileJobPriority.Medium,
      updatedAt: '2026-01-01',
      uploadedBy: 'user@test.com',
      countries: [],
      manufacturerUccNumber: '123',
      assignedTo: 'user@test.com',
      uploadedAt: '2026-01-01',
      ...overrides,
    }) as FileJob;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FileStatusPopupContentComponent],
      providers: [
        {
          provide: FileProcessingNavigationService,
          useValue: { skipGuard: jest.fn().mockReturnValue(false), setSkipGuard: jest.fn(), resetSkipGuard: jest.fn() },
        },
        { provide: Router, useValue: routerMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FileStatusPopupContentComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    fixture.componentRef.setInput('file', makeFile());
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should expose the FileJobStepStatus enum', () => {
    fixture.componentRef.setInput('file', makeFile());
    fixture.detectChanges();

    expect(component.FileJobStepStatus).toBe(FileJobStepStatus);
  });

  it('should expose fileJobStepNameLabel constants', () => {
    fixture.componentRef.setInput('file', makeFile());
    fixture.detectChanges();

    expect(component.fileJobStepNameLabel).toBe(FILE_JOB_STEP_NAME_LABEL);
  });

  it('should expose fileJobStepStatusIcon constants', () => {
    fixture.componentRef.setInput('file', makeFile());
    fixture.detectChanges();

    expect(component.fileJobStepStatusIcon).toBe(FILE_JOB_STEP_STATUS_ICON);
  });

  describe('getStepTooltip()', () => {
    it('should return base label when step has no statusDetail', () => {
      fixture.componentRef.setInput('file', makeFile());
      fixture.detectChanges();
      const step = { name: FileJobStepName.Ingestion, status: FileJobStepStatus.Completed, statusDetail: undefined };

      const result = component.getStepTooltip(step as any);

      expect(result).toBe(`${FILE_JOB_STEP_NAME_LABEL[step.name]} ${FILE_JOB_STEP_STATUS_LABEL[step.status]}`);
    });

    it('should append statusDetail when present', () => {
      fixture.componentRef.setInput('file', makeFile());
      fixture.detectChanges();
      const step = { name: FileJobStepName.Mapping, status: FileJobStepStatus.Failed, statusDetail: 'Missing columns' };

      const result = component.getStepTooltip(step as any);

      const base = `${FILE_JOB_STEP_NAME_LABEL[step.name]} ${FILE_JOB_STEP_STATUS_LABEL[step.status]}`;
      expect(result).toBe(`${base}. Missing columns`);
    });

    it('should return base label when statusDetail is empty string', () => {
      fixture.componentRef.setInput('file', makeFile());
      fixture.detectChanges();
      const step = { name: FileJobStepName.Mapping, status: FileJobStepStatus.InProgress, statusDetail: '' };

      const result = component.getStepTooltip(step as any);

      expect(result).toBe(`${FILE_JOB_STEP_NAME_LABEL[step.name]} ${FILE_JOB_STEP_STATUS_LABEL[step.status]}`);
    });
  });

  describe('onStepClick()', () => {
    it('should return if step is Not Started Yet', () => {
      fixture.componentRef.setInput('file', makeFile());
      fixture.detectChanges();
      const step = { name: FileJobStepName.Mapping, status: FileJobStepStatus.NotStarted };

      const result = component.onStepClick(step as any);

      expect(result).toBeUndefined();
    });

    it('should trigger discard changes modal when navigating to a different step', () => {
      fixture.componentRef.setInput('file', makeFile());
      fixture.componentRef.setInput('hasUnsavedChanges', true);
      const confirmationModal = (component as any).confirmationModalComponent() as any;
      const openSpy = jest.spyOn(confirmationModal, 'open').mockImplementation(() => {});
      fixture.detectChanges();
      const step = { name: FileJobStepName.BusinessRulesConfiguration, status: FileJobStepStatus.InProgress };

      const result = component.onStepClick(step as any);

      expect(openSpy).toHaveBeenCalled();
      expect(result).toBeUndefined();
    });

    it('should not open discard changes modal when clicking the current step', () => {
      fixture.componentRef.setInput('file', makeFile());
      fixture.componentRef.setInput('hasUnsavedChanges', true);
      fixture.detectChanges();
      const confirmationModal = (component as any).confirmationModalComponent() as any;
      const openSpy = jest.spyOn(confirmationModal, 'open').mockImplementation(() => {});
      const step = { name: FileJobStepName.Mapping, status: FileJobStepStatus.InProgress };

      component.onStepClick(step as any);

      expect(openSpy).not.toHaveBeenCalled();
    });

    it('should redirect to step when navigating to a different step', () => {
      fixture.componentRef.setInput('file', makeFile());
      const redirectToStepSpy = jest.spyOn(component as any, 'redirectToStep').mockImplementation(() => {});
      fixture.detectChanges();
      const step = { name: FileJobStepName.BusinessRulesConfiguration, status: FileJobStepStatus.InProgress };

      const result = component.onStepClick(step as any);

      expect((component as any).selectedStep()).toEqual(step);
      expect(redirectToStepSpy).toHaveBeenCalledWith(step);
      expect(result).toBeUndefined();
    });
  });

  describe('onDiscardConfirmed()', () => {
    it('should return if isContinue is false', () => {
      const result = component.onDiscardConfirmed(false);

      expect(result).toBeUndefined();
    });

    it('should navigate to step', () => {
      const redirectToStepSpy = jest.spyOn(component as any, 'redirectToStep').mockImplementation(() => {});
      const setSkipGuardSpy = jest
        .spyOn((component as any).navigationService, 'setSkipGuard')
        .mockImplementation(() => {});
      const step = { name: FileJobStepName.Mapping, status: FileJobStepStatus.InProgress };
      (component as any).selectedStep.set(step);

      const result = component.onDiscardConfirmed(true);

      expect(redirectToStepSpy).toHaveBeenCalledWith(step);
      expect(setSkipGuardSpy).toHaveBeenCalled();
      expect(result).toBeUndefined();
    });
  });

  describe('redirectToStep()', () => {
    it('should emit the mapped ProcessingStep and not navigate when already on the target url', () => {
      fixture.componentRef.setInput('file', makeFile());
      fixture.detectChanges();
      const emitSpy = jest.spyOn(component.stepSelected, 'emit');
      const step = { name: FileJobStepName.Mapping, status: FileJobStepStatus.InProgress };

      (component as any).redirectToStep(step as any);

      expect(emitSpy).toHaveBeenCalledWith(ProcessingStep.Mapping);
      expect((component as any).router.navigateByUrl).not.toHaveBeenCalled();
    });

    it('should emit the mapped ProcessingStep and navigate when on a different url', () => {
      fixture.componentRef.setInput('file', makeFile());
      fixture.detectChanges();
      const emitSpy = jest.spyOn(component.stepSelected, 'emit');
      const step = { name: FileJobStepName.BusinessRulesConfiguration, status: FileJobStepStatus.InProgress };

      (component as any).redirectToStep(step as any);

      expect(emitSpy).toHaveBeenCalledWith(ProcessingStep.BusinessRules);
      expect((component as any).router.navigateByUrl).toHaveBeenCalled();
    });
  });
});
