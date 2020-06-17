export interface IFeatureToggleData {
  Twine_System_Units: boolean;
  Twine_System_Wbs: boolean;
  Twine_System_General: boolean;
  Twine_Estimate: boolean;
  Twine_CostLib: boolean;
  Twine_Attribute_Section: boolean;
}

export class FeatureToggleData implements IFeatureToggleData {
  Twine_System_Units: boolean;
  Twine_System_Wbs: boolean;
  Twine_System_General: boolean;
  Twine_Estimate: boolean;
  Twine_CostLib: boolean;
  Twine_Attribute_Section: boolean;
}

export const initialFeatureData: IFeatureToggleData = {
  Twine_System_Units: false,
  Twine_System_Wbs: false,
  Twine_System_General: false,
  Twine_Estimate: false,
  Twine_CostLib: false,
  Twine_Attribute_Section: false
}
