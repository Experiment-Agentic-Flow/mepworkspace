import { FittingIssueStatusClassPipe } from './fitting-issue-status-class.pipe';

describe('FittingIssueStatusClassPipe', () => {
  let pipe: FittingIssueStatusClassPipe;

  beforeEach(() => {
    pipe = new FittingIssueStatusClassPipe();
  });

  it('should create an instance', () => {
    expect(pipe).toBeTruthy();
  });
  
  it('should return "submitted" for status "Submitted"', () => {
    expect(pipe.transform('Submitted')).toBe('submitted');
  });

  it('should return "under-review" for status "Under Review"', () => {
    expect(pipe.transform('Under Review')).toBe('under-review');
  });

  it('should return "completed" for status "Completed"', () => {
    expect(pipe.transform('Completed')).toBe('completed');
  });

  it('should return "denied" for status "Denied"', () => {
    expect(pipe.transform('Denied')).toBe('denied');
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
