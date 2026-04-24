import { isAssignableWorkPackage } from './work-package-assignable.utils';

describe('isAssignableWorkPackage', () => {
  it('returns false for Complete', () => {
    expect(isAssignableWorkPackage('Complete')).toBe(false);
  });

  it('returns true for other statuses', () => {
    expect(isAssignableWorkPackage('Draft')).toBe(true);
    expect(isAssignableWorkPackage('Ready')).toBe(true);
    expect(isAssignableWorkPackage('In Progress')).toBe(true);
    expect(isAssignableWorkPackage('At Risk')).toBe(true);
    expect(isAssignableWorkPackage('Hold')).toBe(true);
  });

  it('returns true when status is undefined', () => {
    expect(isAssignableWorkPackage(undefined)).toBe(true);
  });
});
