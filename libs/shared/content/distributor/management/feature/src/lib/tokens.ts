import { InjectionToken } from '@angular/core';

export interface DistributorManagementConfig {
  showRelationsAdditionalColumns: boolean;
  requestSupplierFromAddress: string;
  requestSupplierFromName: string;
  requestSupplierToAddress: string;
  requestSupplierToName: string;
}

export const DISTRIBUTOR_MANAGEMENT_CONFIG = new InjectionToken<DistributorManagementConfig>(
  'DISTRIBUTOR_MANAGEMENT_CONFIG'
);
