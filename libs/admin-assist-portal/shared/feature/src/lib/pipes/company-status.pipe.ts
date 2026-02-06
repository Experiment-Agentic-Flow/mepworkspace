import { PipeTransform, Pipe } from '@angular/core';
import { StatusEnum } from '@hcworkspace/admin-assist-portal/branch-search/feature';

@Pipe({ name: 'companyStatusBadge', standalone: false })
export class CompanyStatusFormatPipe implements PipeTransform {
  transform(status: string): string {
    switch (status) {
      case StatusEnum.Active:
        return 'success';

      case StatusEnum.Inactive:
        return 'high-contrast';

      case StatusEnum.Pending:
        return 'secondary';

      default:
        return 'primary';
    }
  }
}