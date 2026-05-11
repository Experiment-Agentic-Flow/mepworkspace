import { FileJobStatusLabelPipe } from './file-job-status-label.pipe';
import {
  FileJob,
  FileJobStatus,
  FileJobStepStatus,
  FileJobStepName,
  FILE_JOB_STATUS_LABEL,
  FILE_JOB_STEP_NAME_LABEL,
} from '@hcworkspace/building-materials/file-processing/model';

describe('FileJobStatusLabelPipe', () => {
  let pipe: FileJobStatusLabelPipe;

  beforeEach(() => {
    pipe = new FileJobStatusLabelPipe();
  });

  it('should create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should return active step name when status is InProgress', () => {
    const file = {
      status: FileJobStatus.InProgress,
      activeStep: FileJobStepName.Mapping,
      steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.InProgress }],
    } as FileJob;

    const result = pipe.transform(file);

    expect(result).toBe(FILE_JOB_STEP_NAME_LABEL[FileJobStepName.Mapping]);
  });

  it('should return active step name for BusinessRules when status is InProgress', () => {
    const file = {
      status: FileJobStatus.InProgress,
      activeStep: FileJobStepName.BusinessRulesConfiguration,
      steps: [{ name: FileJobStepName.BusinessRulesConfiguration, status: FileJobStepStatus.InProgress }],
    } as FileJob;

    const result = pipe.transform(file);

    expect(result).toBe(FILE_JOB_STEP_NAME_LABEL[FileJobStepName.BusinessRulesConfiguration]);
  });

  it('should return failed step name when status is Failed', () => {
    const file = {
      status: FileJobStatus.Failed,
      activeStep: FileJobStepName.RawDataTransformation,
      steps: [
        { name: FileJobStepName.Mapping, status: FileJobStepStatus.Completed },
        { name: FileJobStepName.BusinessRulesConfiguration, status: FileJobStepStatus.Completed },
        { name: FileJobStepName.RawDataTransformation, status: FileJobStepStatus.Failed },
      ],
    } as FileJob;

    const result = pipe.transform(file);

    expect(result).toBe(FILE_JOB_STEP_NAME_LABEL[FileJobStepName.RawDataTransformation]);
  });

  it('should return failed step name for Mapping step when it fails', () => {
    const file = {
      status: FileJobStatus.Failed,
      activeStep: FileJobStepName.Mapping,
      steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.Failed }],
    } as FileJob;

    const result = pipe.transform(file);

    expect(result).toBe(FILE_JOB_STEP_NAME_LABEL[FileJobStepName.Mapping]);
  });

  it('should return status label when status is Failed but no failed step found', () => {
    const file = {
      status: FileJobStatus.Failed,
      activeStep: FileJobStepName.Mapping,
      steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.Completed }],
    } as FileJob;

    const result = pipe.transform(file);

    expect(result).toBe(FILE_JOB_STATUS_LABEL[FileJobStatus.Failed]);
  });

  it('should return status label when status is Completed', () => {
    const file = {
      status: FileJobStatus.Completed,
      activeStep: FileJobStepName.MatchingAndComparison,
      steps: [
        { name: FileJobStepName.Mapping, status: FileJobStepStatus.Completed },
        { name: FileJobStepName.BusinessRulesConfiguration, status: FileJobStepStatus.Completed },
        { name: FileJobStepName.RawDataTransformation, status: FileJobStepStatus.Completed },
        { name: FileJobStepName.MatchingAndComparison, status: FileJobStepStatus.Completed },
      ],
    } as FileJob;

    const result = pipe.transform(file);

    expect(result).toBe(FILE_JOB_STATUS_LABEL[FileJobStatus.Completed]);
  });

  it('should return status label when status is Terminated', () => {
    const file = {
      status: FileJobStatus.Terminated,
      activeStep: FileJobStepName.Mapping,
      steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.Completed }],
    } as FileJob;

    const result = pipe.transform(file);

    expect(result).toBe(FILE_JOB_STATUS_LABEL[FileJobStatus.Terminated]);
  });
});
