import { StatusEnum } from '@hcworkspace/admin-assist-portal/shared/model';
import { CompanyStatusFormatPipe } from './company-status.pipe';

describe('CompanyStatusFormatPipe', () => {
  let pipe: CompanyStatusFormatPipe;

  beforeEach(() => {
    pipe = new CompanyStatusFormatPipe();
  });

  it('should create the pipe', () => {
    expect(pipe).toBeTruthy();
  });

  [
    { status: StatusEnum.Active, badgeColor: 'success' },
    { status: StatusEnum.Inactive, badgeColor: 'high-contrast' },
    { status: StatusEnum.Pending, badgeColor: 'secondary' },
    { status: 'Unknown', badgeColor: 'primary' },
  ].forEach((data) =>
    it(`should convert the status to the right badge color when the status is: ${data.status}`, () => {
      const result = pipe.transform(data.status);

      expect(result).toBe(data.badgeColor);
    })
  );
});
