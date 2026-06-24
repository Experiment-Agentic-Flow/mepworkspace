import { Injectable } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { StateService } from '@hcworkspace/livecount/quantity-takeoff/feature';
import { Observable, combineLatest } from 'rxjs';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AnnotationGroupSaveObject } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { GridViewsFacade } from '@hcworkspace/shared/estimating/grid-views/data-access';
import { View } from '@hcworkspace/shared/estimating/grid-views/model';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';

@Injectable({ providedIn: 'root' })
export class QuantityTakeoffFeatureStateService extends StateService {
  selectedEstimateId$: Observable<string> = this.estimatesFacade.selectedEstimateId$;
  activeDrawingId$: Observable<string> = this.drawingsFacade.selectedId$;
  userId$: Observable<string>;
  isAnnotationGroupDeleted$: Observable<boolean> = this.annotationsFacade.isAnnotationGroupDeleted$;
  isAnnotationGroupDeletionFailed$: Observable<boolean> = this.annotationsFacade.isAnnotationGroupError$;
  annotationsSaved$ = this.annotationsFacade.annotationsSaved$;
  views$: Observable<View[]> = this.gridViewsFacade.views$();
  isApplicationSettingsGroupExists$: Observable<boolean> = this.gridViewsFacade.isApplicationSettingsGroupExists$();
  allDocumentNames: { id: string; name: string }[] = [];
  activeDrawing$: Observable<Drawing> = this.drawingsFacade.selectedDrawing$;
  loadAnnotationsForDrawing = (drawingId: string) => this.annotationsFacade.loadAnnotationsForDrawing(drawingId);

  showCreateViewDialog = (show: boolean) => this.gridViewsFacade.showCreateViewDialog(show);
  loadSelectedViewGridConfig = () => this.gridViewsFacade.loadSelectedViewGridConfig();

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private estimatesFacade: EstimatesFacade,
    private drawingsFacade: DrawingsFacade,
    private gridViewsFacade: GridViewsFacade,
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
          this.allDocumentNames.push({ id: model.id, name: model.activeVersion.name });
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

  getAllDocumentNames() {
    return this.allDocumentNames;
  }
}
