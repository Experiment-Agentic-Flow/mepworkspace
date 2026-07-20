import { FileJobStatusVariantPipe } from './file-job-status-variant.pipe';
import {
  FileJob,
  FileJobStatus,
  FileJobStepStatus,
  FileJobPriority,
  Country,
  FileJobStepName,
} from '@hcworkspace/building-materials/file-processing/model';

describe('FileJobStatusVariantPipe', () => {
  let pipe: FileJobStatusVariantPipe;

  beforeEach(() => {
    pipe = new FileJobStatusVariantPipe();
  });

  it('should create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should return "solid" when file is null', () => {
    const result = pipe.transform(null);
    expect(result).toBe('solid');
  });

  it('should return "solid" when file is undefined', () => {
    const result = pipe.transform(undefined);
    expect(result).toBe('solid');
  });

  it('should return "solid" when file status is Completed', () => {
    const file: FileJob = {
      fileId: '1',
      fileNo: 1,
      fileName: 'test.csv',
      manufacturerName: 'Test Manufacturer',
      status: FileJobStatus.Completed,
      steps: [],
      priority: FileJobPriority.Medium,
      updatedAt: '2026-01-01',
      uploadedBy: 'testuser',
      countries: [Country.US],
      manufacturerUccNumber: '12345',
      assignedTo: 'testuser',
      uploadedAt: '2026-01-01',
    };

    const result = pipe.transform(file);
    expect(result).toBe('solid');
  });

  it('should return "solid" when file status is Failed', () => {
    const file: FileJob = {
      fileId: '1',
      fileNo: 1,
      fileName: 'test.csv',
      manufacturerName: 'Test Manufacturer',
      status: FileJobStatus.Failed,
      steps: [],
      priority: FileJobPriority.Medium,
      updatedAt: '2026-01-01',
      uploadedBy: 'testuser',
      countries: [Country.US],
      manufacturerUccNumber: '12345',
      assignedTo: 'testuser',
      uploadedAt: '2026-01-01',
    };

    const result = pipe.transform(file);
    expect(result).toBe('solid');
  });

  it('should return "outlined" when file status is InProgress and no activeStep', () => {
    const file: FileJob = {
      fileId: '1',
      fileNo: 1,
      fileName: 'test.csv',
      manufacturerName: 'Test Manufacturer',
      status: FileJobStatus.InProgress,
      steps: [],
      priority: FileJobPriority.Medium,
      updatedAt: '2026-01-01',
      uploadedBy: 'testuser',
      countries: [Country.US],
      manufacturerUccNumber: '12345',
      assignedTo: 'testuser',
      uploadedAt: '2026-01-01',
    };

    const result = pipe.transform(file);
    expect(result).toBe('outlined');
  });

  it('should return "outlined" when file status is InProgress with activeStep and step status is InProgress', () => {
    const file: FileJob = {
      fileId: '1',
      fileNo: 1,
      fileName: 'test.csv',
      manufacturerName: 'Test Manufacturer',
      status: FileJobStatus.InProgress,
      activeStep: FileJobStepName.Mapping,
      steps: [
        {
          name: FileJobStepName.Mapping,
          status: FileJobStepStatus.InProgress,
        },
      ],
      priority: FileJobPriority.Medium,
      updatedAt: '2026-01-01',
      uploadedBy: 'testuser',
      countries: [Country.US],
      manufacturerUccNumber: '12345',
      assignedTo: 'testuser',
      uploadedAt: '2026-01-01',
    };

    const result = pipe.transform(file);
    expect(result).toBe('outlined');
  });

  it('should return "solid" when file status is InProgress with activeStep and step status is Completed', () => {
    const file: FileJob = {
      fileId: '1',
      fileNo: 1,
      fileName: 'test.csv',
      manufacturerName: 'Test Manufacturer',
      status: FileJobStatus.InProgress,
      activeStep: FileJobStepName.Mapping,
      steps: [
        {
          name: FileJobStepName.Mapping,
          status: FileJobStepStatus.Completed,
        },
      ],
      priority: FileJobPriority.Medium,
      updatedAt: '2026-01-01',
      uploadedBy: 'testuser',
      countries: [Country.US],
      manufacturerUccNumber: '12345',
      assignedTo: 'testuser',
      uploadedAt: '2026-01-01',
    };

    const result = pipe.transform(file);
    expect(result).toBe('solid');
  });

  it('should return "solid" when file status is InProgress with activeStep and step status is Failed', () => {
    const file: FileJob = {
      fileId: '1',
      fileNo: 1,
      fileName: 'test.csv',
      manufacturerName: 'Test Manufacturer',
      status: FileJobStatus.InProgress,
      activeStep: FileJobStepName.Mapping,
      steps: [
        {
          name: FileJobStepName.Mapping,
          status: FileJobStepStatus.Failed,
        },
      ],
      priority: FileJobPriority.Medium,
      updatedAt: '2026-01-01',
      uploadedBy: 'testuser',
      countries: [Country.US],
      manufacturerUccNumber: '12345',
      assignedTo: 'testuser',
      uploadedAt: '2026-01-01',
    };

    const result = pipe.transform(file);
    expect(result).toBe('solid');
  });

  it('should return "solid" when activeStep does not match any step in the steps array', () => {
    const file: FileJob = {
      fileId: '1',
      fileNo: 1,
      fileName: 'test.csv',
      manufacturerName: 'Test Manufacturer',
      status: FileJobStatus.InProgress,
      activeStep: FileJobStepName.Ingestion,
      steps: [
        {
          name: FileJobStepName.Mapping,
          status: FileJobStepStatus.InProgress,
        },
      ],
      priority: FileJobPriority.Medium,
      updatedAt: '2026-01-01',
      uploadedBy: 'testuser',
      countries: [Country.US],
      manufacturerUccNumber: '12345',
      assignedTo: 'testuser',
      uploadedAt: '2026-01-01',
    };

    const result = pipe.transform(file);
    expect(result).toBe('solid');
  });

  it('should handle multiple steps and return correct variant based on activeStep', () => {
    const file: FileJob = {
      fileId: '1',
      fileNo: 1,
      fileName: 'test.csv',
      manufacturerName: 'Test Manufacturer',
      status: FileJobStatus.InProgress,
      activeStep: FileJobStepName.BusinessRulesConfiguration,
      steps: [
        {
          name: FileJobStepName.Mapping,
          status: FileJobStepStatus.Completed,
        },
        {
          name: FileJobStepName.BusinessRulesConfiguration,
          status: FileJobStepStatus.InProgress,
        },
        {
          name: FileJobStepName.RawDataTransformation,
          status: FileJobStepStatus.NotStarted,
        },
      ],
      priority: FileJobPriority.Medium,
      updatedAt: '2026-01-01',
      uploadedBy: 'testuser',
      countries: [Country.US],
      manufacturerUccNumber: '12345',
      assignedTo: 'testuser',
      uploadedAt: '2026-01-01',
    };

    const result = pipe.transform(file);
    expect(result).toBe('outlined');
  });

  it('should return "outlined" when file status is InProgress with empty steps array and no activeStep', () => {
    const file: FileJob = {
      fileId: '1',
      fileNo: 1,
      fileName: 'test.csv',
      manufacturerName: 'Test Manufacturer',
      status: FileJobStatus.InProgress,
      steps: [],
      priority: FileJobPriority.Medium,
      updatedAt: '2026-01-01',
      uploadedBy: 'testuser',
      countries: [Country.US],
      manufacturerUccNumber: '12345',
      assignedTo: 'testuser',
      uploadedAt: '2026-01-01',
    };

    const result = pipe.transform(file);
    expect(result).toBe('outlined');
  });
});
