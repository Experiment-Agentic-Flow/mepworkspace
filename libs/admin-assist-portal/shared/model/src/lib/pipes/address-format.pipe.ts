import { PipeTransform, Pipe } from '@angular/core';
import { CivicAddress } from '@hcworkspace/admin-assist-portal/app';

@Pipe({ name: 'addressFormat', standalone: false })
export class AddressFormatPipe implements PipeTransform {
  transform(address: CivicAddress): string {
    if (address) {
      const stateAndPostalCode = [address.stateProvince, address.postalCode].filter(Boolean).join(' ');
      const fullAddress = [address.address1, address.address2, address.city, stateAndPostalCode, address.country];

      return fullAddress.filter(Boolean).join(', ');
    } else {
      return 'No billing or shipping address found';
    }
  }
}
