export interface IFeatureToggleData {
  Twine_Estimate: boolean;
  Twine_CostLib: boolean;
  Twine_Project: boolean;
  Twine_WIP: boolean;
  // May also be used in system WBS pages if telling alternates from WBSes
  TWINE_Alternates: boolean;
  Twine_KeyQuantities: boolean;
  Twine_LaborRate: boolean;
}

export class FeatureToggleData implements IFeatureToggleData {
  Twine_Estimate: boolean;
  Twine_CostLib: boolean;
  Twine_Project: boolean;
  Twine_WIP: boolean;
  TWINE_Alternates: boolean;
  Twine_KeyQuantities: boolean;
  Twine_LaborRate: boolean;
}

export const initialFeatureData: IFeatureToggleData = {
  Twine_Estimate: false,
  Twine_CostLib: false,
  Twine_Project: false,
  Twine_WIP: false,
  TWINE_Alternates: false,
  Twine_KeyQuantities: false,
  Twine_LaborRate: false
}