import { PipeTransform, Pipe } from '@angular/core';
import { User } from '@hcworkspace/admin-assist-portal/app';

@Pipe({ name: 'fullName', standalone: false })
export class UserNameFormatPipe implements PipeTransform {
  transform(userName: User): string {
    if (userName) {
      return `${userName?.firstName} ${userName?.lastName}`;
    }
  }
}
