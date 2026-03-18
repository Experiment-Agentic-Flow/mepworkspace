import { Component, effect, EventEmitter, Input, Output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { AnnotationStylesApi } from '@hcworkspace/shared/estimating/annotation-styles/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { distinctUntilChanged, filter, merge, withLatestFrom } from 'rxjs';
import { SchedulesFacade } from '@hcworkspace/shared/estimating/schedules/data-access';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { DxPopupModule } from 'devextreme-angular';
import { TRANSLOCO_SCOPE, TranslocoDirective } from '@jsverse/transloco';
import { featureScopeFactory } from '../../transloco.scope';
import { SharedEstimatingGraphicalTakeoffFeatureModule } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SchedulesDrawingThumbnailsListComponent } from '../../components/schedules-drawing-thumbnails-list/schedules-drawing-thumbnails-list.component';
import { AiSchedulesPreviewPanelComponent } from '../../components/ai-schedules-preview-panel/ai-schedules-preview-panel.component';

import { AISchedule } from '@hcworkspace/shared/estimating/schedules/model';
import { MiscFabricGroupType } from '@hcworkspace/shared/estimating/graphical-takeoff/model';

@Component({
  selector: 'mep-ai-schedule-reader',
  imports: [
    DxPopupModule,
    TranslocoDirective,
    SharedEstimatingGraphicalTakeoffFeatureModule,
    SharedUserInterfaceMepSpinnerModule,
    AiSchedulesPreviewPanelComponent,
    SchedulesDrawingThumbnailsListComponent,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './ai-schedule-reader.component.html',
  styleUrls: ['./ai-schedule-reader.component.scss'],
  standalone: true,
})
export class AiScheduleReaderComponent {
  @Output() cancelButtonClicked = new EventEmitter<void>();
  @Output() processButtonClicked = new EventEmitter<AISchedule[]>();
  @Input() showInProgressSpinner: boolean = false;
  @Input() title: string = '';
  @Input() description: string = '';
  @Input() processButtonText: string = '';
  @Input() showScheduleCategories: boolean = false;
  @Input() listCategories: string[] = [];

  readonly showPreviewPanel = this.schedulesFacade.showAISchedulesPreviewPanel;
  readonly selectedDrawing = this.schedulesFacade.aiSelectedDrawing;

  userId: string = null;
  userName: string = null;
  defaultUserSettings = {
    userId: this.authenticateApi.userId(),
    userName: this.authenticateApi.userName(),
  };

  processSchedulesButtonDisabled: boolean = true;
  getAiSchedulesSuccess: boolean = false;
  noResultsFound: boolean = false;
  currentSchedule: AISchedule = null;
  aiSchedules: AISchedule[] = null;

  constructor(
    private schedulesFacade: SchedulesFacade,
    private authenticateApi: AuthenticateApi,
    private estimatesApi: EstimatesApi,
    private annotationStylesApi: AnnotationStylesApi,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi
  ) {
    //clear any schedules that were left over from the previous time the panel was opened
    this.resetReader();

    effect(() => {
      const selectedDrawing = this.schedulesFacade.aiSelectedDrawing();
      const aiSchedules = this.schedulesFacade.aiSchedulesPending();
      this.processSchedulesButtonDisabled = true;
      this.getAiSchedulesSuccess = false;
      this.aiSchedules = null;

      if (selectedDrawing && aiSchedules && aiSchedules.length > 0) {
        const aiSchedulesFiltered = aiSchedules.filter(
          (s) => s.drawingId == selectedDrawing.id && s.designations && s.designations.length > 0
        );

        if (aiSchedulesFiltered.length > 0) {
          this.aiSchedules = aiSchedulesFiltered;
          this.processSchedulesButtonDisabled = false;
          this.noResultsFound = false;
          this.getAiSchedulesSuccess = true;
        } else {
          this.noResultsFound = true;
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

    this.sharedGraphicalTakeoffApi.loadedDrawingId$.pipe(takeUntilDestroyed()).subscribe((loadedDrawingId) => {
      if (loadedDrawingId) {
        this.sharedGraphicalTakeoffApi.setCanvasTool({ name: MiscFabricGroupType.selectionRectangle }, false);
      }
    });

    // Listen for AI designation failures or no results and stop spinner
    merge(
      this.schedulesFacade.getAiDesignationsFailed$,
      this.schedulesFacade.getAiDesignationsNoResultsFound$
    ).pipe(takeUntilDestroyed())
      .subscribe(() => {
        this.noResultsFound = true;
      });
  }

  onSelectedDrawingChanged(drawing: Drawing | null) {
    this.schedulesFacade.scheduleDrawingSelected(drawing);
  }

  onCancelButtonClicked(e) {
    const selectedDrawing = this.selectedDrawing();
  
  if (selectedDrawing?.id) {
    const drawingId = selectedDrawing.id;
    
    const pendingIds = this.schedulesFacade.aiSchedulesPending()
      .filter(s => s.drawingId === drawingId)
      .map(s => s.id);
    
    this.schedulesFacade.createAiDesignationCancelled(this.selectedDrawing()?.id, pendingIds);
  }
    this.resetReader();
    this.onClosePopUp();
  }

  resetReader() {
    this.schedulesFacade.scheduleDrawingSelected(null);
    this.sharedGraphicalTakeoffApi.cancelAllSelectionRectangles();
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
      listCategories: this.listCategories,
    });
  }

  onSelectionRectangleCancel(itemId: string[]) {
    this.schedulesFacade.createAiDesignationCancelled(this.selectedDrawing()?.id, itemId);
  }

  onProcessSchedulesButtonClicked(e) {
    this.processButtonClicked.emit(this.schedulesFacade.aiSchedulesPending());
  }

  onClosePopUp() {
    this.resetReader();
    this.cancelButtonClicked.emit();
  }

  ngOnDestroy() {
    this.schedulesFacade.disconnectAiDesignationsHub(
      this.estimatesApi.selectedEstimateId(),
      this.authenticateApi.userId()
    );
  }
}
