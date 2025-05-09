import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'fittingIssueStatusClass',
  standalone: true,
})
export class FittingIssueStatusClassPipe implements PipeTransform {
  transform(status: string): string | null {
    switch (status) {
      case 'Submitted':
        return 'submitted';
      case 'Under Review':
        return 'under-review';
      case 'Completed':
        return 'completed';
      case 'Denied':
        return 'denied';
      default:
        return null;
    }
  }
}
