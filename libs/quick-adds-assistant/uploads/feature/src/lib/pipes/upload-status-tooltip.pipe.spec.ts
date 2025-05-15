import { UploadStatusTooltipPipe } from './upload-status-tooltip.pipe';
import { UploadStatus, UploadStatusTooltips } from '@hcworkspace/quick-adds-assistant/uploads/model';

describe('UploadStatusTooltipPipe', () => {
  let pipe: UploadStatusTooltipPipe;

  beforeEach(() => {
    pipe = new UploadStatusTooltipPipe();
  });

  it('should create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should return correct tooltip for Pending', () => {
    expect(pipe.transform(UploadStatus.Pending)).toBe(UploadStatusTooltips[UploadStatus.Pending]);
  });

  it('should return correct tooltip for Completed', () => {
    expect(pipe.transform(UploadStatus.Completed)).toBe(UploadStatusTooltips[UploadStatus.Completed]);
  });

  it('should return backend detail for Failed status', () => {
    const errorMessage = 'Server timeout';
    expect(pipe.transform(UploadStatus.Failed, errorMessage)).toBe(errorMessage);
  });

  it('should return backend detail for Processing status', () => {
    const processingMessage = '10 of 50 files processed';
    expect(pipe.transform(UploadStatus.Processing, processingMessage)).toBe(processingMessage);
  });

  it('should return undefined for unknown status', () => {
    expect(pipe.transform('Unknown' as UploadStatus)).toBeUndefined();
  });
});
