import { Injectable } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { SymbolPointsFacade } from '@hcworkspace/shared/symbol-points/data-access';
import { StateService } from '@hcworkspace/shared/user-settings/feature';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SharedUserSettingsStateService extends StateService {
  allSymbolPoints$;
  selectedSymbolPointIds$;
  enableNewScalesFeature$: Observable<boolean>;
  enableAddersElevationFeature$: Observable<boolean>;
  enableShowOnDrawingFeature$: Observable<boolean>;
  enablePolarModeSettingsfeature$: Observable<boolean>;
  enableSymbolPointsFeature$: Observable<boolean>;
  enableStylesFeature$: Observable<boolean>;

  constructor(
    private symbolPointsFacade: SymbolPointsFacade,
    private licenseFacade: LicenseFacade,
  ) {
    super();
    const environmentFeatures = environment.features;

    this.allSymbolPoints$ = this.symbolPointsFacade.allSymbolPoints$;
    this.selectedSymbolPointIds$ = this.symbolPointsFacade.selectedSymbolPointIds$;
    this.enableNewScalesFeature$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_Scales || environmentFeatures.newScales));
    this.enableAddersElevationFeature$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_AddersElevation || environmentFeatures.addersElevation));
    this.enableShowOnDrawingFeature$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_ShowOnDrawing || environmentFeatures.showOnDrawing));
    this.enablePolarModeSettingsfeature$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_PolarMode || environmentFeatures.polarModeSettings));
    this.enableSymbolPointsFeature$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_SymbolPoints || environmentFeatures.symbolPoints));
    this.enableStylesFeature$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_Styles || environmentFeatures.styles));
  }
  public loadAllSymbolPoints() {
    this.symbolPointsFacade.loadSymbolPoints();
  }

  public loadSelectedSymbolPointIds() {
    this.symbolPointsFacade.loadSelectedSymbolPointIds();
  }

  public updateSelectedSymbolPointIds(selectedSymbolPointIDs: string[]) {
    this.symbolPointsFacade.saveSelectedSymbolPointIds(selectedSymbolPointIDs);
  }
}
