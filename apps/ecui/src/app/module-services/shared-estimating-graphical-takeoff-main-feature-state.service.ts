import { Injectable } from '@angular/core';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { MatchSelection } from '@hcworkspace/shared/estimating/autocount/model';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SubJob } from '@hcworkspace/shared/estimating/estimates/model';
import {
  CanvasSettings,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { StateService } from '@hcworkspace/shared/estimating/graphical-takeoff-main/feature';
import { of } from 'rxjs';
import { map } from 'rxjs/operators';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';

@Injectable({
  providedIn: 'root',
})
export class SharedEstimatingGraphicalTakeoffMainFeatureStateService extends StateService {
  selectedSubJob$ = of(<SubJob>{});
  canvasSettings$ = this.sharedGraphicalTakeoffSettingsStateService.userSettings$.pipe(
    map((userSettings) => userSettings?.canvasSettings as CanvasSettings)
  );

  constructor(
    private autocountFacade: AutocountFacade,
    private drawingsFacade: DrawingsFacade,
    private sharedGraphicalTakeoffSettingsStateService: SharedGraphicalTakeoffSettingsStateService  ) {
    super();
  }

  setScaleOnDrawing(scale: Scale, activeDrawing: Drawing): void {
    if (scale && activeDrawing) {
      this.drawingsFacade.editDrawingScale(activeDrawing.id, scale, activeDrawing.scaleId);
    }
  }

  selectDrawing = (drawingId: any) => this.drawingsFacade.selectDrawing(drawingId);

  saveCalibratedDrawingScale = (calibratedScale: Scale) =>
    this.drawingsFacade.saveCalibratedDrawingScale(calibratedScale);

  updateSelectedMatches = (matchSelections: MatchSelection[]) =>
    this.autocountFacade.updateSelectedMatches(matchSelections);

  canDeleteLinkedAnnotations = () => false;
}
