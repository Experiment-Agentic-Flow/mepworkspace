import { Injectable } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { StateService } from '@hcworkspace/livecount/quantity-takeoff/feature';
import { Observable, of } from 'rxjs';
import { MockService } from '../services/mock.service';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AnnotationGroupSaveObject } from '@hcworkspace/shared/estimating/annotations/model';
import { MepGridViewsFacade } from '@hcworkspace/livecount/mep-grid-views/data-access';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/platform/user-settings-data-access';

@Injectable({ providedIn: 'root' })
export class QuantityTakeoffFeatureStateService extends StateService {
  currentAnnotation$ = this.annotationsFacade.currentAnnotation$;
  currentAnnotationQuantities$ = this.annotationsFacade.currentAnnotationQuantities$;
  selectedEstimateId$: Observable<string> = of(this.mockService.loadEstimate().id);
  activeDrawingId$: Observable<string> = of(this.mockService.loadDrawings()[0].id);
  userId$: Observable<string>;
  isAnnotationGroupDeleted$: Observable<boolean> = this.annotationsFacade.isAnnotationGroupDeleted$;
  isAnnotationGroupDeletionFailed$: Observable<boolean> = this.annotationsFacade.isAnnotationGroupError$;
  userSettings$: Observable<any> = this.sharedUserSettingsFacade.userSettings$;
  
  createAnnotationGroup = (payload: any) => this.annotationsFacade.createAnnotationGroup(payload);
  resetCurrentTakeoff = () => this.annotationsFacade.resetCurrentTakeoff();
  loadAnnotationsForDrawing = (drawingId: string) => this.annotationsFacade.loadAnnotationsForDrawing(drawingId);
  toggleCreateViewDialog = (toggleDialog: boolean) => this.mepGridViewsFacade.toggleCreateViewDialog(toggleDialog);

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private mockService: MockService,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private mepGridViewsFacade: MepGridViewsFacade,
    private sharedUserSettingsFacade: SharedUserSettingsFacade,
  ) {
    super();
    this.userId$ = this.mepAuthenticateFacade.userId$;
  }

  saveAnnotationGroups(annotationGroups: AnnotationGroupSaveObject[]) {
    this.annotationsFacade.saveAnnotationGroups(annotationGroups);
  }

  deleteAnnotationGroupByQuantityTakeoffId(quantityTakeoffId: string) {
    this.annotationsFacade.deleteAnnotationGroupByEstimateLineItemId(quantityTakeoffId);
  }

  loadUserSettings() {
    this.sharedUserSettingsFacade.loadUserSettings();
  }

  updateUserSettings(propertyPath: string, payload: any) {
    this.sharedUserSettingsFacade.updateUserSettings(propertyPath, payload);
  }

  loadGridState() {
    this.sharedUserSettingsFacade?.userSettings$.subscribe((view) => {
      if (view) {
        return view.gridConfig?.toPromise();
      }
    });
  }
}
