import {
  FILE_JOB_STATUS_ICON,
  FILE_JOB_STEP_STATUS_ICON,
  FileJob,
  FileJobPriority,
  FileJobStepName,
  FileJobStepStatus,
  FileJobStatus,
} from '@hcworkspace/building-materials/file-processing/model';
import { FileJobStatusIconPipe } from './file-job-status-icon.pipe';

const makeJob = (status: FileJobStatus, overrides: Partial<FileJob> = {}): FileJob =>
  ({
    fileId: 'job-1',
    fileNo: 1,
    fileName: 'file.xlsx',
    manufacturerName: 'Acme',
    status,
    steps: [],
    priority: FileJobPriority.Medium,
    updatedAt: '2026-01-01',
    uploadedBy: 'user@test.com',
    countries: [],
    manufacturerUccNumber: null,
    uploadedAt: '2026-01-01',
    assignedTo: 'user@test.com',
    ...overrides,
  }) as FileJob;

describe('FileJobStatusIconPipe', () => {
  let pipe: FileJobStatusIconPipe;

  beforeEach(() => {
    pipe = new FileJobStatusIconPipe();
  });

  it('returns empty string for null input', () => {
    expect(pipe.transform(null)).toBe('');
  });

  it('returns empty string for undefined input', () => {
    expect(pipe.transform(undefined)).toBe('');
  });

  it('returns file status icon when status is not InProgress', () => {
    expect(pipe.transform(makeJob(FileJobStatus.Completed))).toBe(FILE_JOB_STATUS_ICON[FileJobStatus.Completed]);
  });

  it('returns active-step status icon when status is InProgress', () => {
    const file = makeJob(FileJobStatus.InProgress, {
      activeStep: FileJobStepName.Mapping,
      steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.Processing }],
    });

    expect(pipe.transform(file)).toBe(FILE_JOB_STEP_STATUS_ICON[FileJobStepStatus.Processing]);
  });

  it('falls back to file status icon when active step status is missing', () => {
    const file = makeJob(FileJobStatus.InProgress, {
      activeStep: FileJobStepName.BusinessRulesConfiguration,
      steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.Processing }],
    });

    expect(pipe.transform(file)).toBe(FILE_JOB_STATUS_ICON[FileJobStatus.InProgress]);
  });
});
