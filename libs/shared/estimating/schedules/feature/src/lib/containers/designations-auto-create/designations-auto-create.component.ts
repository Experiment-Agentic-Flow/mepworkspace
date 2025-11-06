import { Component, effect, EventEmitter, Input, Output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { AnnotationStylesApi } from '@hcworkspace/shared/estimating/annotation-styles/api';
import { AISchedule } from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { distinctUntilChanged, filter, withLatestFrom } from 'rxjs';
import { SchedulesFacade } from '@hcworkspace/shared/estimating/schedules/data-access';


@Component({
  selector: 'mep-designations-auto-create',
  templateUrl: './designations-auto-create.component.html',
  styleUrls: ['./designations-auto-create.component.scss'],
  standalone: false
})
export class DesignationsAutoCreateComponent {
  @Output() cancelButtonClicked = new EventEmitter<void>();
  @Output() processButtonClicked = new EventEmitter<AISchedule>();
  @Input() showInProgressSpinner: boolean = false;

  readonly showPreviewPanel = this.schedulesFacade.showAISchedulesPreviewPanel;
  readonly selectedDrawing = this.schedulesFacade.aiSelectedDrawing;

  userId: string = null;
  userName: string = null;
  defaultUserSettings = {
    userId: this.authenticateApi.userId(),
    userName: this.authenticateApi.userName(),
  };

  aiScheduleTitle: string = '';
  processSchedulesButtonDisabled: boolean = true;
  getAiSchedulesSuccess: boolean = false;
  noResultsFound: boolean = false;
  scheduleLoaded: boolean = false;
  currentSchedule: AISchedule = null;

  constructor(
    private schedulesFacade: SchedulesFacade,
    private authenticateApi: AuthenticateApi,
    private estimatesApi: EstimatesApi,
    private annotationStylesApi: AnnotationStylesApi
  ) {
    effect(() => {
      const selectedDrawing = this.schedulesFacade.aiSelectedDrawing();
      const aiSchedules = this.schedulesFacade.aiSchedules();

      this.scheduleLoaded = false;
      this.aiScheduleTitle = '';
      this.processSchedulesButtonDisabled = true;
      this.getAiSchedulesSuccess = false;
      this.currentSchedule = null;

      if (selectedDrawing && aiSchedules && aiSchedules.length > 0) {
        //At the moment we are only expecting one schedule back from the AI so this will always be the first item in the array
        const schedule = aiSchedules.find((s) => s.drawingId == selectedDrawing.id);
        if (schedule && schedule.designations && schedule.designations.length > 0) {
          this.currentSchedule = { ...schedule };
          this.scheduleLoaded = true;
          this.aiScheduleTitle = this.currentSchedule.name;
          this.processSchedulesButtonDisabled = false;
          this.noResultsFound = false;
          this.getAiSchedulesSuccess = true;
        } else {
          this.noResultsFound = true;
          this.scheduleLoaded = false;
        }
      }
    });

    this.schedulesFacade.createAiDesignationsHub(this.estimatesApi.selectedEstimateId(), authenticateApi.userId());

    this.estimatesApi.selectedEstimateId$
      .pipe(
        distinctUntilChanged(),
        withLatestFrom(this.annotationStylesApi.jobStyles$, this.estimatesApi.selectedEstimate$),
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
    this.schedulesFacade.aiDrawingSelected(drawing);
  }

  onCancelButtonClicked(e) {
    this.schedulesFacade.createAiDesignationsCancelled(this.selectedDrawing()?.id);
    this.cancelButtonClicked.emit();
  }

  onCloseSchedulesPanel() {
    this.schedulesFacade.onShowHideAISChedulesPreviewPanelClicked();
  }

  onSelectionRectangleSubmit(e) {
    this.getAiSchedulesSuccess = false;
    this.noResultsFound = false;

    this.schedulesFacade.getAiDesignations({
      drawingId: this.schedulesFacade.aiSelectedDrawing()?.id,
      snapshotImageUrl: e.drawingSnapshotUrl,
      estimateId: this.estimatesApi.selectedEstimateId(),
    });
  }

  onSelectionRectangleCancel() {
    this.schedulesFacade.createAiDesignationsCancelled(this.selectedDrawing()?.id);
  }

  onProcessSchedulesButtonClicked(e) {
   this.processButtonClicked.emit(this.currentSchedule);
  }

  ngOnDestroy() {
    this.schedulesFacade.disconnectAiDesignationsHub(
      this.estimatesApi.selectedEstimateId(),
      this.authenticateApi.userId()
    );
  }
}
