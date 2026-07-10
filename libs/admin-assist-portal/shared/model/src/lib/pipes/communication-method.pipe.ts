import { PipeTransform, Pipe } from '@angular/core';
import { CommunicationMethodEnum } from '@hcworkspace/admin-assist-portal/app';
import { ProcurementConfiguration } from 'apps/admin-assist-portal/src/app/models/erp-registration-service/responses/procurement-configuration.model';

@Pipe({ name: 'communicationMethod', standalone: false })
export class CommunicationMethodFormatPipe implements PipeTransform {
  transform(procurementConfiguration: ProcurementConfiguration): string {
    if(procurementConfiguration?.procurementEnabled === false) {
      return 'Email';
    }
    
    switch (procurementConfiguration?.communicationMethod) {
      case CommunicationMethodEnum.Polling:
      case CommunicationMethodEnum.Callback:
        return 'Boomi API';

      case CommunicationMethodEnum.EDI:
        return 'Boomi EDI';

      case CommunicationMethodEnum.Email:
        return 'Email';

      default:
        return 'No data available';
    }
  }
}