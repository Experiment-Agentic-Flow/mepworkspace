import { EstimateViewModel } from '@hcworkspace/shared/estimating/estimates/model';

export class MEPEstimateDto extends EstimateViewModel {
  static constraints = {
    name: { minLength: 1, maxLength: 256 },
  };

  constructor(user = "") {
    super(user);
  }

  // this is missing from EstimateViewModel/EstimateInfo even though it exists on the EstimateData service's EstimateDomain class
  modifiedDate: Date;

  // this is also missing from EstimateViewModel/EstimateInfo but EstCon is probably the only user of this field
  customPayload: string;
}
