import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/ecui/shared/estimates/feature';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EstimatesFacade } from '@hcworkspace/ecui/shared/estimates/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { UnlinkTakeoffId } from '@hcworkspace/shared/estimating/annotations/model';
import { SharedGraphicalTakeoffSettingsApi } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-api';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/platform/user-settings-data-access';
import { UserSettingsData } from '@hcworkspace/shared/platform/user-settings-model';
import { Observable } from 'rxjs';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';

@Injectable({
  providedIn: 'root',
})
export class EcuiSharedEstimatesStateService extends StateService {
  userSettings$: Observable<any>;
  isMetricAnnotations = false;
  
  constructor(
    private estimatesFacade: EstimatesFacade,
    private sharedUserSettingsFacade: SharedUserSettingsFacade,
    private sharedGraphicalTakeoffSettingsApi: SharedGraphicalTakeoffSettingsApi,
    private annotationsFacade: AnnotationsFacade
  ) {
    super();
    this.userSettings$ = this.sharedGraphicalTakeoffSettingsApi.graphicalTakeoffSettings$;

    this.estimatesFacade.selectedEstimateMeasurementSystem$.pipe(takeUntilDestroyed()).subscribe((measurementSystem) => {
      this.isMetricAnnotations = measurementSystem === MeasurementSystem.MetricScale;
    });      
  }

  public saveUserSettings(settings) {
    this.sharedUserSettingsFacade.saveUserSettings(settings?.value as UserSettingsData);
  }

  public clearSelectedAnnotationGroup() {
    this.annotationsFacade.clearSelectedAnnotations();
  }

  public unlinkTakeoffs(unlinkTakeoffIds: UnlinkTakeoffId[]) {
    this.annotationsFacade.unlinkTakeoffs(unlinkTakeoffIds);
  }

  public linkAnnotationGroup(groupId: string, takeoffId: string) {
    this.annotationsFacade.linkAnnotationGroup(groupId, takeoffId);
  }

  public getDrawingAreaUnit(): string {
    return this.isMetricAnnotations ? "m2" : "sqft"; // this will do for now
  }

  public getDrawingLengthUnit(): string {
    return this.isMetricAnnotations ? "m" : "ft"; // this will do for now
  }

  public getDrawingCountUnit(): string {
    return "each";
  }
}
