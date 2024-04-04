import { Injectable } from '@angular/core';
import { MEP_GRID_VIEWS_FEATURE_KEY, MepGridViewsFacade } from '@hcworkspace/livecount/mep-grid-views/data-access';
import { View } from '@hcworkspace/livecount/mep-grid-views/model';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { StateService } from '@hcworkspace/livecount/quantity-takeoff/feature';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroupSaveObject } from '@hcworkspace/shared/estimating/annotations/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Observable, of } from 'rxjs';
import { filter } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { MockService } from '../services/mock.service';

@Injectable({ providedIn: 'root' })
export class QuantityTakeoffFeatureStateService extends StateService {
  currentAnnotation$ = this.annotationsFacade.currentAnnotation$;
  currentAnnotationLinkedQty$ = this.annotationsFacade.currentAnnotationLinkedQty$;
  selectedEstimateId$: Observable<string> = of(this.mockService.selectEstimate().id);
  activeDrawingId$: Observable<string> = of(this.mockService.loadDrawings()[0].id);
  userId$: Observable<string>;
  isAnnotationGroupDeleted$: Observable<boolean> = this.annotationsFacade.isAnnotationGroupDeleted$;
  isAnnotationGroupDeletionFailed$: Observable<boolean> = this.annotationsFacade.isAnnotationGroupError$;
  annotationsSaved$ = this.annotationsFacade.annotationsSaved$;

  viewSettingsGroupKey: string;
  views$: Observable<View[]> = this.mepGridViewsFacade.views$;
  selectedView$: Observable<View> = this.mepGridViewsFacade.selectedView$;
  createdView$: Observable<View> = this.mepGridViewsFacade.createdView$;
  isGridViewUpdated$: Observable<boolean> = this.mepGridViewsFacade.isGridViewUpdated$;
  isApplicationSettingsGroupExists$: Observable<boolean> = this.mepGridViewsFacade.isApplicationSettingsGroupExists$;
  activeDrawing$: Observable<Drawing> = of(this.mockService.loadDrawings()[0]);
  model3DProperties$: Observable<string[]> = this.modelsFacade.model3DProperties$;
  loadAnnotationsForDrawing = (drawingId: string) => this.annotationsFacade.loadAnnotationsForDrawing(drawingId);

  showCreateViewDialog = (show: boolean) => this.mepGridViewsFacade.showCreateViewDialog(show);
  loadSelectedViewGridConfig = this.mepGridViewsFacade.loadSelectedViewGridConfig;
  setIsGridUpdated = (isUpdated: boolean) => this.mepGridViewsFacade.setIsGridUpdated(isUpdated);

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private mepGridViewsFacade: MepGridViewsFacade,
    private mockService: MockService,
    private modelsFacade: ModelsFacade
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

  deleteAnnotationGroupsByQuantityTakeoffIds(quantityTakeoffIds: string[]) {
    this.annotationsFacade.deleteAnnotationGroupsByItemIds(quantityTakeoffIds);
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

  getAllDocumentNames() {
    return [];
  }
}
