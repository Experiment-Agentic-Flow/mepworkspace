import { FittingIssueStatusIconPipe } from './fitting-issue-status-icon.pipe';

describe('FittingIssueStatusIconPipe', () => {
  let pipe: FittingIssueStatusIconPipe;

  beforeEach(() => {
    pipe = new FittingIssueStatusIconPipe();
  });

  it('should create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should return correct icon for "Submitted"', () => {
    expect(pipe.transform('Submitted')).toBe('/assets/images/icons/send-colored-icon.svg');
  });

  it('should return correct icon for "Under Review"', () => {
    expect(pipe.transform('Under Review')).toBe('/assets/images/icons/eye-colored-icon.svg');
  });

  it('should return correct icon for "Completed"', () => {
    expect(pipe.transform('Completed')).toBe('/assets/images/icons/check-circle-colored-icon.svg');
  });

  it('should return correct icon for "Denied"', () => {
    expect(pipe.transform('Denied')).toBe('/assets/images/icons/off-circle-colored-icon.svg');
  });

  it('should return null for unknown status', () => {
    expect(pipe.transform('In Progress')).toBeNull();
  });

  it('should return null for empty string', () => {
    expect(pipe.transform('')).toBeNull();
  });

  it('should return null for null input', () => {
    expect(pipe.transform(null)).toBeNull();
  });
});
