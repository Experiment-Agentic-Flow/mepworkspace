import { PricingConfiguration } from './pricing-configuration.model';
import { ProcurementConfiguration } from './procurement-configuration.model';

export class DistributorErpRegistration {
  id: string;
  companyCode: string;
  distributorId: string;
  pricingConfiguration: PricingConfiguration = new PricingConfiguration();
  procurementConfiguration: ProcurementConfiguration = new ProcurementConfiguration();
}
