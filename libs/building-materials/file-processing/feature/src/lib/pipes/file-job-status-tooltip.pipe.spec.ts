import { FileJobStatusTooltipPipe } from './file-job-status-tooltip.pipe';
import {
  FileJob,
  FileJobStatus,
  FileJobStepName,
  FileJobStepStatus,
  FILE_JOB_STEP_NAME_LABEL,
  FILE_JOB_STEP_STATUS_LABEL,
} from '@hcworkspace/building-materials/file-processing/model';

describe('FileJobStatusTooltipPipe', () => {
  let pipe: FileJobStatusTooltipPipe;

  beforeEach(() => {
    jest.resetAllMocks();
    pipe = new FileJobStatusTooltipPipe();
  });

  it('should create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should return step name and status label when status is InProgress with a matching activeStep', () => {
    const file = {
      status: FileJobStatus.InProgress,
      activeStep: FileJobStepName.Mapping,
      steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.InProgress }],
    } as FileJob;

    const result = pipe.transform(file);

    const expected = `${FILE_JOB_STEP_NAME_LABEL[FileJobStepName.Mapping]} ${FILE_JOB_STEP_STATUS_LABEL[FileJobStepStatus.InProgress]}`;
    expect(result).toBe(expected);
  });

  it('should append statusDetail when the matched step has statusDetail', () => {
    const file = {
      status: FileJobStatus.InProgress,
      activeStep: FileJobStepName.RawDataTransformation,
      steps: [
        {
          name: FileJobStepName.RawDataTransformation,
          status: FileJobStepStatus.InProgress,
          statusDetail: 'Row 42 failed validation',
        },
      ],
    } as FileJob;

    const result = pipe.transform(file);

    const base = `${FILE_JOB_STEP_NAME_LABEL[FileJobStepName.RawDataTransformation]} ${FILE_JOB_STEP_STATUS_LABEL[FileJobStepStatus.InProgress]}`;
    expect(result).toBe(`${base}. Row 42 failed validation`);
  });

  it('should return failed step name and status label when status is Failed', () => {
    const file = {
      status: FileJobStatus.Failed,
      activeStep: FileJobStepName.Mapping,
      steps: [
        { name: FileJobStepName.Ingestion, status: FileJobStepStatus.Completed },
        { name: FileJobStepName.Mapping, status: FileJobStepStatus.Failed },
      ],
    } as FileJob;

    const result = pipe.transform(file);

    const expected = `${FILE_JOB_STEP_NAME_LABEL[FileJobStepName.Mapping]} ${FILE_JOB_STEP_STATUS_LABEL[FileJobStepStatus.Failed]}`;
    expect(result).toBe(expected);
  });

  it('should append statusDetail for a failed step when statusDetail is present', () => {
    const file = {
      status: FileJobStatus.Failed,
      activeStep: FileJobStepName.BusinessRulesConfiguration,
      steps: [
        {
          name: FileJobStepName.BusinessRulesConfiguration,
          status: FileJobStepStatus.Failed,
          statusDetail: 'Duplicate rule detected',
        },
      ],
    } as FileJob;

    const result = pipe.transform(file);

    const base = `${FILE_JOB_STEP_NAME_LABEL[FileJobStepName.BusinessRulesConfiguration]} ${FILE_JOB_STEP_STATUS_LABEL[FileJobStepStatus.Failed]}`;
    expect(result).toBe(`${base}. Duplicate rule detected`);
  });

  it('should return empty string when status is InProgress but no step matches activeStep', () => {
    const file = {
      status: FileJobStatus.InProgress,
      activeStep: FileJobStepName.Mapping,
      steps: [{ name: FileJobStepName.Ingestion, status: FileJobStepStatus.InProgress }],
    } as FileJob;

    const result = pipe.transform(file);

    expect(result).toBe('');
  });

  it('should return empty string when status is InProgress but activeStep is falsy', () => {
    const file = {
      status: FileJobStatus.InProgress,
      activeStep: null,
      steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.InProgress }],
    } as unknown as FileJob;

    const result = pipe.transform(file);

    expect(result).toBe('');
  });

  it('should return empty string when status is Failed but no failed step exists', () => {
    const file = {
      status: FileJobStatus.Failed,
      activeStep: FileJobStepName.Mapping,
      steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.Completed }],
    } as FileJob;

    const result = pipe.transform(file);

    expect(result).toBe('');
  });

  it('should return empty string for a terminal status that is neither InProgress nor Failed', () => {
    const file = {
      status: FileJobStatus.Completed,
      activeStep: undefined,
      steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.Completed }],
    } as unknown as FileJob;

    const result = pipe.transform(file);

    expect(result).toBe('');
  });

  it('should return empty string when input is null', () => {
    expect(pipe.transform(null)).toBe('');
  });

  it('should return empty string when input is undefined', () => {
    expect(pipe.transform(undefined)).toBe('');
  });

  describe('when passed a FileJobStep directly', () => {
    it('should return step name and status label', () => {
      const step = { name: FileJobStepName.Ingestion, status: FileJobStepStatus.Completed };

      const result = pipe.transform(step);

      const expected = `${FILE_JOB_STEP_NAME_LABEL[FileJobStepName.Ingestion]} ${FILE_JOB_STEP_STATUS_LABEL[FileJobStepStatus.Completed]}`;
      expect(result).toBe(expected);
    });

    it('should append statusDetail when present', () => {
      const step = { name: FileJobStepName.Mapping, status: FileJobStepStatus.Failed, statusDetail: 'Missing columns' };

      const result = pipe.transform(step);

      const base = `${FILE_JOB_STEP_NAME_LABEL[FileJobStepName.Mapping]} ${FILE_JOB_STEP_STATUS_LABEL[FileJobStepStatus.Failed]}`;
      expect(result).toBe(`${base}. Missing columns`);
    });

    it('should return base label when statusDetail is empty string', () => {
      const step = { name: FileJobStepName.Mapping, status: FileJobStepStatus.InProgress, statusDetail: '' };

      const result = pipe.transform(step);

      expect(result).toBe(
        `${FILE_JOB_STEP_NAME_LABEL[FileJobStepName.Mapping]} ${FILE_JOB_STEP_STATUS_LABEL[FileJobStepStatus.InProgress]}`
      );
    });
  });
});
