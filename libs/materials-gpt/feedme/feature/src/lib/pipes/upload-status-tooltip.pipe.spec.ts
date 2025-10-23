import { UploadStatusTooltipPipe } from './upload-status-tooltip.pipe';
import { UploadStatus, UploadStatusTooltips } from '@hcworkspace/materials-gpt/feedme/model';

describe('UploadStatusTooltipPipe', () => {
  let pipe: UploadStatusTooltipPipe;

  beforeEach(() => {
    pipe = new UploadStatusTooltipPipe();
  });

  it('should create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should return correct tooltip for Uploaded', () => {
    expect(pipe.transform(UploadStatus.Uploaded)).toBe(UploadStatusTooltips[UploadStatus.Uploaded]);
  });

  it('should return correct tooltip for Processing', () => {
    expect(pipe.transform(UploadStatus.Processing)).toBe(UploadStatusTooltips[UploadStatus.Processing]);
  });

  it('should return correct tooltip for Completed', () => {
    expect(pipe.transform(UploadStatus.Completed)).toBe(UploadStatusTooltips[UploadStatus.Completed]);
  });

  it('should return backend detail for Failed status', () => {
    const errorMessage = 'Server timeout';
    expect(pipe.transform(UploadStatus.Failed, errorMessage)).toBe(errorMessage);
  });

  it('should return undefined for unknown status', () => {
    expect(pipe.transform('Unknown' as UploadStatus)).toBeUndefined();
  });

  it('should return a formatted message with 25% for "1/4"', () => {
    expect(pipe.transform(UploadStatus.Processing, '1/4')).toBe('File is processing (25%): 1/4 products');
  });
});

