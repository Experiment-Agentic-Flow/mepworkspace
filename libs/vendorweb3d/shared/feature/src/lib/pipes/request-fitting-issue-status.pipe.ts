import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'fittingIssueStatusStyle'
})
export class FittingIssueStatusStylePipe implements PipeTransform {
  transform(status: string): { icon: string; className: string } {
    switch (status) {
      case 'Submitted':
        return {
          icon: '/assets/images/icons/send-icon.svg',
          className: '#007bff'
        };
      case 'Under Review':
        return {
          icon: '/assets/images/icons/eye-icon.svg',
          className: '#ffc107'
        };
      case 'Completed':
        return {
          icon: '/assets/images/icons/check-circle-icon.svg',
          className: '#28a745' 
        };
      case 'Denied':
        return {
          icon: '/assets/images/icons/off-circle-icon.svg',
          className: '#dc3545' 
        };
    }
  }
}
