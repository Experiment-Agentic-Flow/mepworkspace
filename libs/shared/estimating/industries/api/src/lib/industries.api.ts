import { IndustryData } from '@hcworkspace/shared/estimating/industries/model';

export abstract class IndustriesApi {
  abstract getIndustries(): IndustryData[];
}
