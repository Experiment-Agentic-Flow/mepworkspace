import {
  FileJob,
  FileJobPriority,
  FileJobStepName,
  FileJobStepStatus,
  FileJobStatus,
} from '@hcworkspace/building-materials/file-processing/model';
import { FileJobStatusClassPipe } from './file-job-status-class.pipe';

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

describe('FileJobStatusClassPipe', () => {
  let pipe: FileJobStatusClassPipe;

  beforeEach(() => {
    pipe = new FileJobStatusClassPipe();
  });

  it('should return empty string when input is null', () => {
    expect(pipe.transform(null)).toBe('');
  });

  it('should return empty string when input is undefined', () => {
    expect(pipe.transform(undefined)).toBe('');
  });

  it('should return lowercase file status when status is not InProgress', () => {
    const file = makeJob(FileJobStatus.Completed);
    expect(pipe.transform(file)).toBe('completed');
  });

  it('should return lowercase file status when status is InProgress but has no activeStep', () => {
    const file = makeJob(FileJobStatus.InProgress, {
      activeStep: null,
    });
    expect(pipe.transform(file)).toBe('inprogress');
  });

  it('should return lowercase active step status when status is InProgress', () => {
    const file = makeJob(FileJobStatus.InProgress, {
      activeStep: FileJobStepName.Mapping,
      steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.Processing }],
    });

    expect(pipe.transform(file)).toBe('processing');
  });

  it('should return lowercase active step status when status is InProgress and step is Completed', () => {
    const file = makeJob(FileJobStatus.InProgress, {
      activeStep: FileJobStepName.BusinessRulesConfiguration,
      steps: [{ name: FileJobStepName.BusinessRulesConfiguration, status: FileJobStepStatus.Completed }],
    });

    expect(pipe.transform(file)).toBe('completed');
  });

  it('should return lowercase active step status when status is InProgress and step is Processing', () => {
    const file = makeJob(FileJobStatus.InProgress, {
      activeStep: FileJobStepName.RawDataTransformation,
      steps: [{ name: FileJobStepName.RawDataTransformation, status: FileJobStepStatus.Processing }],
    });

    expect(pipe.transform(file)).toBe('processing');
  });

  it('should fall back to file status when active step is not found in steps array', () => {
    const file = makeJob(FileJobStatus.InProgress, {
      activeStep: FileJobStepName.BusinessRulesConfiguration,
      steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.Processing }],
    });

    expect(pipe.transform(file)).toBe('inprogress');
  });

  it('should handle Failed status', () => {
    const file = makeJob(FileJobStatus.Failed);
    expect(pipe.transform(file)).toBe('failed');
  });

  it('should handle Terminated status', () => {
    const file = makeJob(FileJobStatus.Terminated);
    expect(pipe.transform(file)).toBe('terminated');
  });
});
