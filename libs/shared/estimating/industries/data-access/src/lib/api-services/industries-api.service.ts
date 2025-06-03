import { Injectable } from '@angular/core';
import { IndustriesApi } from '@hcworkspace/shared/estimating/industries/api';
import { IndustryData } from '@hcworkspace/shared/estimating/industries/model';
import { IndustryProviderService } from '../services/industry-provider.service';

@Injectable({
  providedIn: 'root',
})
export class IndustriesApiService implements IndustriesApi {
  constructor(private industriesProvider: IndustryProviderService) {}

  getIndustries(): IndustryData[] {
    return this.industriesProvider.getIndustries();
  }
}
