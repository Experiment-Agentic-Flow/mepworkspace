import { Injectable } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { StateService } from '@hcworkspace/livecount/quantity-takeoff/feature';
import { Observable, combineLatest } from 'rxjs';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AnnotationGroupSaveObject } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { MepGridViewsFacade } from '@hcworkspace/livecount/mep-grid-views/data-access';

import { View } from '@hcworkspace/livecount/mep-grid-views/model';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';

@Injectable({ providedIn: 'root' })
export class QuantityTakeoffFeatureStateService extends StateService {
  currentAnnotation$ = this.annotationsFacade.currentAnnotation$;
  currentAnnotationLinkedQty$ = this.annotationsFacade.currentAnnotationLinkedQty$;
  selectedEstimateId$: Observable<string> = this.estimatesFacade.selectedEstimateId$;
  activeDrawingId$: Observable<string> = this.drawingsFacade.selectedId$;
  userId$: Observable<string>;
  isAnnotationGroupDeleted$: Observable<boolean> = this.annotationsFacade.isAnnotationGroupDeleted$;
  isAnnotationGroupDeletionFailed$: Observable<boolean> = this.annotationsFacade.isAnnotationGroupError$;
  annotationsSaved$ = this.annotationsFacade.annotationsSaved$;
  views$: Observable<View[]> = this.mepGridViewsFacade.views$;
  selectedView$: Observable<View> = this.mepGridViewsFacade.selectedView$;
  isGridViewUpdated$: Observable<boolean> = this.mepGridViewsFacade.isGridViewUpdated$;
  isApplicationSettingsGroupExists$: Observable<boolean> = this.mepGridViewsFacade.isApplicationSettingsGroupExists$;
  allDocumentNames: { id: string; name: string }[] = [];
  activeDrawing$: Observable<Drawing> = this.drawingsFacade.selectedDrawing$;
  loadAnnotationsForDrawing = (drawingId: string) => this.annotationsFacade.loadAnnotationsForDrawing(drawingId);

  showCreateViewDialog = (show: boolean) => this.mepGridViewsFacade.showCreateViewDialog(show);
  loadSelectedViewGridConfig = this.mepGridViewsFacade.loadSelectedViewGridConfig;
  setIsGridUpdated = (isUpdated: boolean) => this.mepGridViewsFacade.setIsGridUpdated(isUpdated);

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private estimatesFacade: EstimatesFacade,
    private drawingsFacade: DrawingsFacade,
    private mepGridViewsFacade: MepGridViewsFacade,
    private modelsFacade: ModelsFacade
  ) {
    super();
    this.userId$ = this.mepAuthenticateFacade.userId$;

    combineLatest([this.drawingsFacade.allActiveDrawings$, this.modelsFacade.models$]).subscribe(
      ([drawings, models]) => {
        this.allDocumentNames = [];
        drawings.forEach((drawing) => {
          this.allDocumentNames.push({ id: drawing.id, name: drawing.name });
        });
        models.forEach((model) => {
          this.allDocumentNames.push({ id: model.id, name: model.name });
        });
      }
    );
  }
  saveAnnotationGroups(annotationGroups: AnnotationGroupSaveObject[]) {
    this.annotationsFacade.saveAnnotationGroups(annotationGroups);
  }

  deleteAnnotationGroupsByQuantityTakeoffIds(quantityTakeoffIds: string[]) {
    this.annotationsFacade.deleteAnnotationGroupsByItemIds(quantityTakeoffIds);
  }

  setSelectedView(view: View) {
    this.mepGridViewsFacade.setSelectedView(view);
  }

  getAllDocumentNames() {
    return this.allDocumentNames;
  }
}
