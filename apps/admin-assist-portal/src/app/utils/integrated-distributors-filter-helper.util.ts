import { IntegratedDistributor } from "../models/admin-assist-service/responses/integrated-distributor.model";
import { IntegratedDistributorsFilters } from "../models/admin-assist-service/responses/integrated-distributors-filter.model";

export class IntegratedDistributorsFilterHelper {
  static filter(distributors: IntegratedDistributor[], filters: IntegratedDistributorsFilters | null): IntegratedDistributor[] {
    if (!distributors) return [];
    if (!filters) return distributors;

    const companyTerm = filters.generalCompanyFilter?.toLowerCase().trim();
    const activeCriteria = (Object.keys(filters) as Array<keyof IntegratedDistributorsFilters>)
      .filter(key => 
        key !== 'generalCompanyFilter' && 
        filters[key] !== null && 
        filters[key] !== undefined && 
        filters[key] !== ''
      );

    const istrue = distributors.filter(item => {
      const matchesGeneral = !companyTerm || 
        item.companyName?.toLowerCase().includes(companyTerm) || 
        item.companyId?.toString().includes(companyTerm) ||
        item.parentCompanyName?.toLowerCase().includes(companyTerm) || 
        item.parentCompanyId?.toString().includes(companyTerm);

      if (!matchesGeneral) return false;

      return activeCriteria.every(key => {
        const filterVal = filters[key];
        const itemVal = (item as any)[key];
        const type = IntegratedDistributorsFilters.types[key];

        if (itemVal === null || itemVal === undefined) return false;

        switch (type) {
          case 'string':
          case 'number':
            return itemVal.toString().toLowerCase().includes(filterVal!.toString().toLowerCase().trim());
          
          case 'boolean':
            return itemVal === filterVal;
          
          case 'date':
            return new Date(itemVal) >= (filterVal as any).startDate && new Date(itemVal) <= (filterVal as any).endDate;
          
          default:
            return true;
        }
      });
    });

    return istrue;
  }
}