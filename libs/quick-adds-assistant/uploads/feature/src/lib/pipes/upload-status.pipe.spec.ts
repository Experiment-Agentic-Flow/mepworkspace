import { UploadStatusPipe } from './upload-status.pipe';
import { UploadStatus } from '@hcworkspace/quick-adds-assistant/uploads/model';

describe('UploadStatusPipe', () => {
  let pipe = new UploadStatusPipe();

  beforeEach(() => {
    pipe = new UploadStatusPipe();
  });

  it('should create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should transform Uploaded to "Waiting to process"', () => {
    expect(pipe.transform(UploadStatus.Uploaded)).toBe('Waiting to process');
  });

  it('should transform Pending to "Waiting to process"', () => {
    expect(pipe.transform(UploadStatus.Pending)).toBe('Waiting to process');
  });

  it('should transform Completed to "Ready"', () => {
    expect(pipe.transform(UploadStatus.Completed)).toBe('Ready');
  });

  it('should return Processing as-is', () => {
    expect(pipe.transform(UploadStatus.Processing)).toBe('Processing');
  });

  it('should return Failed as-is', () => {
    expect(pipe.transform(UploadStatus.Failed)).toBe('Failed');
  });

  it('should return Paused as-is', () => {
    expect(pipe.transform(UploadStatus.Paused)).toBe('Paused');
  });

  it('should return Cancelled as-is', () => {
    expect(pipe.transform(UploadStatus.Cancelled)).toBe('Cancelled');
  });


  it('should return "Unknown status" for unknown value', () => {
    expect(pipe.transform('UnexpectedValue')).toBe('Unknown status');
  });
});
