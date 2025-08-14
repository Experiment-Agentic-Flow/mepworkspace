import { UploadStatusIconPipe } from './upload-status-icon.pipe';
import { UploadStatus } from '@hcworkspace/quick-adds-assistant/uploads/model';

describe('UploadStatusIconPipe', () => {
  let pipe: UploadStatusIconPipe;

  beforeEach(() => {
    pipe = new UploadStatusIconPipe();
  });

  it('should create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should return correct icon for "Pending"', () => {
    expect(pipe.transform(UploadStatus.Pending)).toBe('/assets/images/icons/clock-icon.svg');
  });

  it('should return correct icon for "Uploaded"', () => {
    expect(pipe.transform(UploadStatus.Uploaded)).toBe('/assets/images/icons/clock-icon.svg');
  });

  it('should return correct icon for "Processing"', () => {
    expect(pipe.transform(UploadStatus.Processing)).toBe('/assets/images/icons/circle-notch-icon.svg');
  });

  it('should return correct icon for "Completed"', () => {
    expect(pipe.transform(UploadStatus.Completed)).toBe('/assets/images/icons/check-circle-icon.svg');
  });

  it('should return correct icon for "Denied"', () => {
    expect(pipe.transform(UploadStatus.Failed)).toBe('/assets/images/icons/error-filled-icon.svg');
  });
  
  it('should return correct icon for "Cancelled"', () => {
    expect(pipe.transform(UploadStatus.Cancelled)).toBe('/assets/images/icons/cancelled-icon.svg');
  });

  
  it('should return correct icon for "Paused"', () => {
    expect(pipe.transform(UploadStatus.Paused)).toBe('/assets/images/icons/paused-icon.svg');
  });

  it('should return null for empty string', () => {
    expect(pipe.transform('')).toBeNull();
  });

  it('should return null for null input', () => {
    expect(pipe.transform(null)).toBeNull();
  });
});