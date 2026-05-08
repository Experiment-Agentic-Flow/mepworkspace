import { IntegratedDistributor } from "../models/admin-assist-service/responses/integrated-distributor.model";
import { IntegratedDistributorsFilters } from "../models/admin-assist-service/responses/integrated-distributors-filter.model";

export class IntegratedDistributorsFilterHelper {
  static filter(distributors: IntegratedDistributor[], filters: IntegratedDistributorsFilters | null): IntegratedDistributor[] {
    if (!distributors) return [];
    if (!filters) return distributors;

    const companyTerm = filters.generalCompanyFilter?.toLowerCase().trim();

    return distributors.filter(item => {
      const matchesCompany = !companyTerm || 
        item.companyName?.toLowerCase().includes(companyTerm) || 
        item.companyId?.toString().toLowerCase().includes(companyTerm) ||
        item.parentCompanyName?.toLowerCase().includes(companyTerm) || 
        item.parentCompanyId?.toString().toLowerCase().includes(companyTerm);

      return matchesCompany;
    });
  }
}