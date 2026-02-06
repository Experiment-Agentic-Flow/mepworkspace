import { PricingConfiguration } from "./pricing-configuration.model";
import { ProcurementConfiguration } from "./procurement-configuration.model";

export interface DistributorErpRegistration {
  id: string;
  companyCode: string;
  distributorId: string;
  pricingConfiguration: PricingConfiguration;
  procurementConfiguration: ProcurementConfiguration
}