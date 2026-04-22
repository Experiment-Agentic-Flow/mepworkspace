import { UserRoleTypeDisplayPipe } from './user-role-type-display.pipe';
import { UserRoleTypeEnum } from '@hcworkspace/admin-assist-portal/app';

describe('UserRoleTypeDisplayPipe', () => {
  let pipe: UserRoleTypeDisplayPipe;

  beforeEach(() => {
    pipe = new UserRoleTypeDisplayPipe();
  });

  it('should return "Internal Developer" when the role is InternalCompanyDeveloper', () => {
    const role = UserRoleTypeEnum.InternalCompanyDeveloper;
    const result = pipe.transform(role);

    expect(result).toBe('Internal Developer');
  });

  [ null, undefined ].forEach(value => {
    it(`should return undefined when value is ${value}`, () => {
      const result = pipe.transform(value);
      expect(result).toBeUndefined();
    });
  });
});
