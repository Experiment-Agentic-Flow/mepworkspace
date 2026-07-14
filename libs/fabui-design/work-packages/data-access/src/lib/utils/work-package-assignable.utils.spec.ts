import { isAssignableWorkPackage } from './work-package-assignable.utils';

describe('isAssignableWorkPackage', () => {
  it('returns false for Completed', () => {
    expect(isAssignableWorkPackage('Completed')).toBe(false);
  });

  it('returns true for other statuses', () => {
    expect(isAssignableWorkPackage('Draft')).toBe(true);
    expect(isAssignableWorkPackage('Ready for Fab')).toBe(true);
    expect(isAssignableWorkPackage('Released to Shop')).toBe(true);
    expect(isAssignableWorkPackage('In Progress')).toBe(true);
  });

  it('returns true when status is undefined', () => {
    expect(isAssignableWorkPackage(undefined)).toBe(true);
  });
});
