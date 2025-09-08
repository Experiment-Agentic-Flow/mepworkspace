import { Component, effect, EventEmitter, Output} from '@angular/core';
import { DxListModule } from 'devextreme-angular';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { CommonModule } from '@angular/common';
import { DesignationsDrawingThumbnailsListComponent } from '../../components/designations-drawing-thumbnails-list/designations-drawing-thumbnails-list.component';
import { AiDesignationsFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { TranslocoDirective } from '@jsverse/transloco';
import { SharedEstimatingGraphicalTakeoffFeatureModule } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { of } from 'rxjs';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { AiDesignationsPreviewGridComponent } from '../../components/ai-designations-preview-grid/ai-designations-preview-grid.component';
import { AiDesignationsPreviewPanelComponent } from '../../components/ai-designations-preview-panel/ai-designations-preview-panel.component';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';


@Component({
    selector: 'mep-designations-auto-create',
    templateUrl: './designations-auto-create.component.html',
    styleUrls: ['./designations-auto-create.component.scss'],
    imports: [
       DxListModule,
       CommonModule,
       DesignationsDrawingThumbnailsListComponent,
       TranslocoDirective,
       SharedEstimatingGraphicalTakeoffFeatureModule,
       AiDesignationsPreviewPanelComponent

    ],
})
export class DesignationsAutoCreateComponent {
  @Output() cancelButtonClicked = new EventEmitter<void>();

  //this may need to be implemented once the lasso is working.
  //If not can be removed from here and the html
  readonly activeAnnotations$ = of([]);
  readonly showPreviewPanel = this.aiDesignationsFacade.showAISchedulesPreviewPanel;
  readonly selectedDrawing = this.aiDesignationsFacade.aiSelectedDrawing;

  userId: string = null;
  userName: string = null;
  defaultUserSettings = {
    userId: this.authenticateApi.userId(),
    userName: this.authenticateApi.userName(),
  }

  aiScheduleTitle: string = '';
  createDesignationsButtonDisabled: boolean = true;
  getAiSchedulesSuccess: boolean = false;

  constructor(
    private aiDesignationsFacade: AiDesignationsFacade,
    private authenticateApi: AuthenticateApi,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private estimatesApi: EstimatesApi,
  ) {
    effect(() => {
      const aiSchedules = this.aiDesignationsFacade.aiSchedules();
      const success = aiSchedules && aiSchedules.length > 0;

      this.aiScheduleTitle = success ? aiSchedules[0].name : '';
      this.getAiSchedulesSuccess = success;
      this.createDesignationsButtonDisabled = !success;
    });

    this.aiDesignationsFacade.createAiDesignationsHub(this.estimatesApi.selectedEstimateId(), authenticateApi.userId());
  }

  onSelectedDrawingChanged(drawing: Drawing | null) {
    this.aiDesignationsFacade.aiDrawingSelected(drawing);
    this.sharedGraphicalTakeoffApi.cancelSelectionRectangle();
  }

  onCancelButtonClicked(e){
    this.cancelButtonClicked.emit();
  }

  onCloseSchedulesPanel() {
    this.aiDesignationsFacade.onShowHideAISChedulesPreviewPanelClicked();
  }

  onSelectionRectangleSubmit(e) {
    this.getAiSchedulesSuccess = false;
    console.log('snapshotUrl', e.drawingSnapshotUrl);

    this.aiDesignationsFacade.getAiDesignations({
      drawingId: this.aiDesignationsFacade.aiSelectedDrawing()?.id,
      snapshotImageUrl: e.drawingSnapshotUrl,
      estimateId: this.estimatesApi.selectedEstimateId(),
    });
  }

  ngOnDestroy() {
    this.aiDesignationsFacade.disconnectAiDesignationsHub(this.estimatesApi.selectedEstimateId(), this.userId);
  }
}
