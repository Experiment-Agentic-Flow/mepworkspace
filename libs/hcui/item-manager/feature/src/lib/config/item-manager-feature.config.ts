import { Injectable } from '@angular/core';
import { RegionsIndustriesConfig } from '@hcworkspace/shared/estimating/custom-assemblies/model';

@Injectable()
export class ItemManagerFeatureConfig {
  regionsIndustriesConfig: RegionsIndustriesConfig;
}
