import { PipeTransform, Pipe } from '@angular/core';
import { Phone } from '@hcworkspace/admin-assist-portal/app';

@Pipe({ name: 'phoneNumberFormat', standalone: false })
export class PhoneNumberFormatPipe implements PipeTransform {
  transform(phone: Phone): string {
    if (phone) {
      const firstPart = phone.phoneNumber.slice(0, 3);
      const secondPart = phone.phoneNumber.slice(3);

      return `(${phone.areaCode}) ${firstPart}-${secondPart}`;
    }
  }
}
