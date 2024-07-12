import { Injectable } from '@angular/core';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { MatchSelection } from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import {
  CanvasSettings,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { StateService } from '@hcworkspace/shared/estimating/graphical-takeoff-main/feature';
import { map } from 'rxjs/operators';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';

@Injectable({
  providedIn: 'root',
})
export class SharedEstimatingGraphicalTakeoffMainFeatureStateService extends StateService {
  canvasSettings$ = this.sharedGraphicalTakeoffSettingsStateService.userSettings$.pipe(
    map((userSettings) => userSettings?.canvasSettings as CanvasSettings)
  );

  constructor(
    private autocountFacade: AutocountFacade,
    private sharedGraphicalTakeoffSettingsStateService: SharedGraphicalTakeoffSettingsStateService  ) {
    super();
  }
  
  updateSelectedMatches = (matchSelections: MatchSelection[]) =>
    this.autocountFacade.updateSelectedMatches(matchSelections);

  canDeleteLinkedAnnotations = () => true;
}
