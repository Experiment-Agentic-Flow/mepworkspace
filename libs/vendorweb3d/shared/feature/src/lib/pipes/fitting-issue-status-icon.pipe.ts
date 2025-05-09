import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'fittingIssueStatusIcon',
  standalone: true,
})
export class FittingIssueStatusIconPipe implements PipeTransform {
  transform(status: string): string | null {
    switch (status) {
      case 'Submitted':
        return '/assets/images/icons/send-colored-icon.svg';
      case 'Under Review':
        return '/assets/images/icons/eye-colored-icon.svg';
      case 'Completed':
        return '/assets/images/icons/check-circle-colored-icon.svg';
      case 'Denied':
        return '/assets/images/icons/off-circle-colored-icon.svg';
      default:
        return null;
    }
  }
}
