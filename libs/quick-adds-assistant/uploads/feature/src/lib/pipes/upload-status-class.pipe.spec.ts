import { UploadStatusClassPipe } from './upload-status-class.pipe';
import { UploadStatus } from '@hcworkspace/quick-adds-assistant/uploads/model';

describe('UploadStatusClassPipe', () => {
  let pipe: UploadStatusClassPipe;

  beforeEach(() => {
    pipe = new UploadStatusClassPipe();
  });

  it('should create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should return "pending" for status "Uploaded"', () => {
    expect(pipe.transform(UploadStatus.Uploaded)).toBe('pending');
  });

  it('should return "pending" for status "Pending"', () => {
    expect(pipe.transform(UploadStatus.Pending)).toBe('pending');
  });

  it('should return "processing" for status "Processing"', () => {
    expect(pipe.transform(UploadStatus.Processing)).toBe('processing');
  });

  it('should return "completed" for status "Completed"', () => {
    expect(pipe.transform(UploadStatus.Completed)).toBe('completed');
  });

  it('should return "failed" for status "Failed"', () => {
    expect(pipe.transform(UploadStatus.Failed)).toBe('failed');
  });

  it('should return "cancelled" for status "Cancelled"', () => {
    expect(pipe.transform(UploadStatus.Cancelled)).toBe('cancelled');
  });

  it('should return "paused" for status "Paused"', () => {
    expect(pipe.transform(UploadStatus.Paused)).toBe('paused');
  });

  it('should return null for an unknown status', () => {
    expect(pipe.transform('Unknown')).toBeNull();
  });

  it('should return null for empty string', () => {
    expect(pipe.transform('')).toBeNull();
  });

  it('should return null for null input', () => {
    expect(pipe.transform(null)).toBeNull();
  });
});
