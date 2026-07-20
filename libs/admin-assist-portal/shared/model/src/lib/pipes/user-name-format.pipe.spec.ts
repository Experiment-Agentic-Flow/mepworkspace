import { User } from '@hcworkspace/admin-assist-portal/app';
import { UserNameFormatPipe } from './user-name-format.pipe';

describe('UserNameFormatPipe', () => {
  let pipe: UserNameFormatPipe;

  beforeEach(() => {
    pipe = new UserNameFormatPipe();
  });

  it('should create the pipe', () => {
    expect(pipe).toBeTruthy();
  });

  it('should convert the user name properly', () => {
    const user: User = {
      emailAddress: 'vlad_dancu@trimble.com',
      firstName: 'Vlad',
      lastName: 'Dancu',
      tsoUserId: 12345,
      userStatus: 'Active',
    };

    const result = pipe.transform(user);

    expect(result).toBe('Vlad Dancu');
  });

  it('should return undefined when user name is null', () => {
    const result = pipe.transform(null as any);
    expect(result).toBeUndefined();
  });

  it('should return undefined when user name is undefined', () => {
    const result = pipe.transform(undefined as any);
    expect(result).toBeUndefined();
  });
});
