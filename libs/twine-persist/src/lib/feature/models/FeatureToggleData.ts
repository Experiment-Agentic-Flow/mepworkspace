export interface IFeatureToggleData {
  Twine_System_Units: boolean;
  Twine_System_Wbs: boolean;
  Twine_System_General: boolean;
  Twine_Estimate: boolean;
}

export class FeatureToggleData implements IFeatureToggleData {
  Twine_System_Units: boolean;
  Twine_System_Wbs: boolean;
  Twine_System_General: boolean;
  Twine_Estimate: boolean;
}

export const initialFeatureData: IFeatureToggleData = {
  Twine_System_Units: false,
  Twine_System_Wbs: false,
  Twine_System_General: false,
  Twine_Estimate: false
}
