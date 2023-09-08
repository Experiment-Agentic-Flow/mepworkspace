import { Injectable } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { StateService } from '@hcworkspace/livecount/quantity-takeoff/feature';
import { Observable, of } from 'rxjs';
import { MockService } from '../services/mock.service';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AnnotationGroupSaveObject } from '@hcworkspace/shared/estimating/annotations/model';
import { MEP_GRID_VIEWS_FEATURE_KEY, MepGridViewsFacade } from '@hcworkspace/livecount/mep-grid-views/data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { filter, map, withLatestFrom } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { View } from '@hcworkspace/livecount/mep-grid-views/model';

@Injectable({ providedIn: 'root' })
export class QuantityTakeoffFeatureStateService extends StateService {
  currentAnnotation$ = this.annotationsFacade.currentAnnotation$;
  currentAnnotationQuantities$ = this.annotationsFacade.currentAnnotationQuantities$;
  selectedEstimateId$: Observable<string> = of(this.mockService.loadEstimate().id);
  activeDrawingId$: Observable<string> = of(this.mockService.loadDrawings()[0].id);
  userId$: Observable<string>;
  isAnnotationGroupDeleted$: Observable<boolean> = this.annotationsFacade.isAnnotationGroupDeleted$;
  isAnnotationGroupDeletionFailed$: Observable<boolean> = this.annotationsFacade.isAnnotationGroupError$;

  viewSettingsGroupKey: string;
  view$: Observable<View[]> = this.mepGridViewsFacade.views$;
  selectedView$: Observable<View> = this.mepGridViewsFacade.selectedView$;
  isApplicationSettingsGroupExists$: Observable<boolean> = this.mepGridViewsFacade.isApplicationSettingsGroupExists$;
  loadSelectedViewGridConfig = this.mepGridViewsFacade.loadSelectedViewGridConfig;

  createAnnotationGroup = (payload: any) => this.annotationsFacade.createAnnotationGroup(payload);
  resetCurrentTakeoff = () => this.annotationsFacade.resetCurrentTakeoff();
  loadAnnotationsForDrawing = (drawingId: string) => this.annotationsFacade.loadAnnotationsForDrawing(drawingId);
  toggleCreateViewDialog = (toggleDialog: boolean) => this.mepGridViewsFacade.toggleCreateViewDialog(toggleDialog);

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private mockService: MockService,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private mepGridViewsFacade: MepGridViewsFacade,
    private customerFacade: CustomerFacade
  ) {
    super();
    this.userId$ = this.mepAuthenticateFacade.userId$;

    this.mepAuthenticateFacade.userId$.pipe(filter((userId) => !!userId)).subscribe((userId) => {
      this.viewSettingsGroupKey = `${environment.applicationId}.${userId}.${MEP_GRID_VIEWS_FEATURE_KEY}`;
    });
  }

  saveAnnotationGroups(annotationGroups: AnnotationGroupSaveObject[]) {
    this.annotationsFacade.saveAnnotationGroups(annotationGroups);
  }

  deleteAnnotationGroupByQuantityTakeoffId(quantityTakeoffId: string) {
    this.annotationsFacade.deleteAnnotationGroupByEstimateLineItemId(quantityTakeoffId);
  }

  getAllMepGridViews() {
    this.mepGridViewsFacade.getAllMepGridViews(this.viewSettingsGroupKey);
  }

  saveMepGridView(view: View) {
    this.mepGridViewsFacade.saveMepGridView(this.viewSettingsGroupKey, view);
  }

  updateMepGridView(id: string, propertyPath: string, value: any) {
    this.mepGridViewsFacade.updateMepGridView(this.viewSettingsGroupKey, id, propertyPath, value);
  }

  setSelectedView(view: View) {
    this.mepGridViewsFacade.setSelectedView(view);
  }

  checkApplicationSettingsGroupExists() {
    this.mepGridViewsFacade.checkApplicationSettingsGroupExists(this.viewSettingsGroupKey);
  }
}
