import { Pipe, PipeTransform } from '@angular/core';
import { IntegratedDistributorsFilters } from "@hcworkspace/admin-assist-portal/app";

@Pipe({name: 'filterType', standalone: false})
export class FilterTypePipe implements PipeTransform {
  transform(value: any): string {
    if (!value) return 'text';
    
    return IntegratedDistributorsFilters.types[value as keyof IntegratedDistributorsFilters] || 'string';
  }
}