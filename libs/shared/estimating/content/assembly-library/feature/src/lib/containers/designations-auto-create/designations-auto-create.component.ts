import { Component, effect, EventEmitter, Output } from '@angular/core';
import { DxListModule } from 'devextreme-angular';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { CommonModule } from '@angular/common';
import { DesignationsDrawingThumbnailsListComponent } from '../../components/designations-drawing-thumbnails-list/designations-drawing-thumbnails-list.component';
import { AiDesignationsFacade } from '@hcworkspace/shared/estimating/content/assembly-library/data-access';
import { TranslocoDirective } from '@jsverse/transloco';
import { SharedEstimatingGraphicalTakeoffFeatureModule } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { distinctUntilChanged, filter, of, withLatestFrom } from 'rxjs';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { AiDesignationsPreviewPanelComponent } from '../../components/ai-designations-preview-panel/ai-designations-preview-panel.component';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { AISchedule } from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AnnotationStylesApi } from '@hcworkspace/shared/estimating/annotation-styles/api';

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
    AiDesignationsPreviewPanelComponent,
    SharedUserInterfaceMepSpinnerModule,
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
  };

  aiScheduleTitle: string = '';
  createDesignationsButtonDisabled: boolean = true;
  getAiSchedulesSuccess: boolean = false;
  noResultsFound: boolean = false;
  scheduleLoaded: boolean = false;
  currentSchedule: AISchedule = null;
  createAiDesignationsInProgress: boolean = false;

  constructor(
    private aiDesignationsFacade: AiDesignationsFacade,
    private authenticateApi: AuthenticateApi,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private estimatesApi: EstimatesApi,
    private annotationStylesApi: AnnotationStylesApi,
  ) {
    effect(() => {
      const selectedDrawing = this.aiDesignationsFacade.aiSelectedDrawing();
      const aiSchedules = this.aiDesignationsFacade.aiSchedules();

      this.scheduleLoaded = false;
      this.aiScheduleTitle = '';
      this.createDesignationsButtonDisabled = true;
      this.getAiSchedulesSuccess = false;
      this.currentSchedule = null;

      if (selectedDrawing && aiSchedules && aiSchedules.length > 0) {
        //At the moment we are only expecting one schedule back from the AI so this will always be the first item in the array
        const schedule = aiSchedules.find((s) => s.drawingId == selectedDrawing.id);
        if (schedule && schedule.designations && schedule.designations.length > 0) {
          this.currentSchedule = { ...schedule };
          this.scheduleLoaded = true;
          this.aiScheduleTitle = this.currentSchedule.name;
          this.createDesignationsButtonDisabled = false;
          this.noResultsFound = false;
          this.getAiSchedulesSuccess = true;
        } else {
          this.noResultsFound = true;
          this.scheduleLoaded = false;
        }
      }
    });

    this.aiDesignationsFacade.createAiDesignationsHub(this.estimatesApi.selectedEstimateId(), authenticateApi.userId());

    aiDesignationsFacade.createAiDesignationsSuccess$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.createAiDesignationsInProgress = false;
    });

     this.estimatesApi.selectedEstimateId$
      .pipe(
        distinctUntilChanged(),
        withLatestFrom(
          this.annotationStylesApi.jobStyles$,
          this.estimatesApi.selectedEstimate$
        ),
        filter(([estimateId, jobStyles, selectedEstimate]) => {
          return !(jobStyles.length > 0 && jobStyles[0].jobId === estimateId);
        }),
        takeUntilDestroyed()
      )
      .subscribe(([estimateId, jobStyles, selectedEstimate]) => {
        this.annotationStylesApi.loadJobStyles(estimateId, selectedEstimate.industry);
      });


  }

  onSelectedDrawingChanged(drawing: Drawing | null) {
    this.aiDesignationsFacade.aiDrawingSelected(drawing);
    this.sharedGraphicalTakeoffApi.cancelSelectionRectangle();
  }

  onCancelButtonClicked(e) {
    this.aiDesignationsFacade.createAiDesignationsCancelled(this.selectedDrawing()?.id);
    this.cancelButtonClicked.emit();
  }

  onCloseSchedulesPanel() {
    this.aiDesignationsFacade.onShowHideAISChedulesPreviewPanelClicked();
  }

  onSelectionRectangleSubmit(e) {
    this.getAiSchedulesSuccess = false;
    this.noResultsFound = false;

    this.aiDesignationsFacade.getAiDesignations({
      drawingId: this.aiDesignationsFacade.aiSelectedDrawing()?.id,
      snapshotImageUrl: e.drawingSnapshotUrl,
      estimateId: this.estimatesApi.selectedEstimateId(),
    });
  }

  onSelectionRectangleCancel() {
    this.aiDesignationsFacade.createAiDesignationsCancelled(this.selectedDrawing()?.id);
  }

  onCreateDesignationsButtonClicked(e) {
    this.createAiDesignationsInProgress = true;
    const listCategories = 'Estimating:Designations';
    const contentList = {
      description: this.currentSchedule?.name,
      parentId: null,
      entityId: this.estimatesApi.selectedEstimateId(),
    } as ContentList;
    this.aiDesignationsFacade.createAiDesignationsAndContentList(
      this.estimatesApi.selectedEstimateId(),
      this.currentSchedule?.designations,
      contentList,
      listCategories,
      this.currentSchedule?.drawingId
    );
  }

  ngOnDestroy() {
    this.aiDesignationsFacade.disconnectAiDesignationsHub(
      this.estimatesApi.selectedEstimateId(),
      this.authenticateApi.userId()
    );
  }
}
