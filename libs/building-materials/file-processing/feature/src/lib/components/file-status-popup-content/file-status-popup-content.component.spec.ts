import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  FILE_JOB_STEP_NAME_LABEL,
  FILE_JOB_STEP_STATUS_ICON,
  FileJob,
  FileJobPriority,
  FileJobStatus,
  FileJobStepName,
  FileJobStepStatus,
} from '@hcworkspace/building-materials/file-processing/model';
import { FileStatusPopupContentComponent } from './file-status-popup-content.component';

describe('FileStatusPopupContentComponent', () => {
  let component: FileStatusPopupContentComponent;
  let fixture: ComponentFixture<FileStatusPopupContentComponent>;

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
});
