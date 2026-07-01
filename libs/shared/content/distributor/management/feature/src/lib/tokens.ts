import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';

export interface DistributorManagementConfig {
  showRelationsAdditionalColumns$: Observable<boolean>;
  requestSupplierFromAddress: string;
  requestSupplierFromName: string;
  requestSupplierToAddress: string;
  requestSupplierToName: string;
}

export const DISTRIBUTOR_MANAGEMENT_CONFIG = new InjectionToken<DistributorManagementConfig>(
  'DISTRIBUTOR_MANAGEMENT_CONFIG'
);
