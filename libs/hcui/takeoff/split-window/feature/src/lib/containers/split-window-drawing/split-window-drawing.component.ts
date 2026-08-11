import {
  AfterViewInit,
  Component,
  computed,
  effect,
  HostListener,
  inject,
  OnDestroy,
  OnInit,
  Signal,
  TemplateRef,
  untracked,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { TakeoffMode } from '@hcworkspace/hcui/takeoff/core/model';
import { TakeoffOrchestratorApi } from '@hcworkspace/hcui/takeoff/orchestrator/api';
import { AnnotationPersistencePreparationService } from '@hcworkspace/hcui/takeoff/shared/util';
import {
  PRIMARY_APPLICATION_WINDOW_NAME,
  SplitWindowDrawingFacade,
} from '@hcworkspace/hcui/takeoff/split-window/data-access';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { AnnotationGroupPersistenceData, AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import {
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationWith,
  TakeoffAnnotationGroup,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import { AutocountDesignationPanelComponent } from '@hcworkspace/hcui/takeoff/assemblies/feature';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SharedGraphicalTakeoffApi, TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { SchedulesApi } from '@hcworkspace/shared/estimating/schedules/api';
import { TextSearchApiService } from '@hcworkspace/shared/estimating/text-search/data-access';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TakeoffAutomaticFittingService } from '@hcworkspace/takeoff/estimate/data-access';
import { Guid } from 'guid-typescript';
import { BehaviorSubject, combineLatest, filter, take, withLatestFrom } from 'rxjs';

@Component({
  selector: 'mep-split-window-drawing',
  templateUrl: './split-window-drawing.component.html',
  styleUrls: ['./split-window-drawing.component.scss'],
  providers: [TakeoffAutomaticFittingService],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SplitWindowDrawingComponent implements AfterViewInit, OnDestroy, OnInit {
  @ViewChild('reviewPanelTemplate', { static: true }) private readonly reviewPanelTemplate: TemplateRef<any>;
  @ViewChild(AutocountDesignationPanelComponent) private designationPanel: AutocountDesignationPanelComponent;

  selectedEstimateLineItemId$: BehaviorSubject<string> = new BehaviorSubject<string>(null);
  isSpinnerVisible = false;
  private selectedLineItemId: string;
  private selectedLineItemDescription: string;
  private activeDrawing: Drawing;
  private estimateLineItemId: string;

  private readonly annotationPersistencePreparationService = inject(AnnotationPersistencePreparationService);
  private readonly annotationQuantityProcessor = inject(AnnotationQuantityProcessor);
  private readonly annotationsApi = inject(AnnotationsApi);
  private readonly drawingCompareApi = inject(DrawingCompareApi);
  private readonly drawingsApi = inject(DrawingsApi);
  private readonly estimatesApi = inject(EstimatesApi);
  private readonly mepDialogService = inject(MepDialogService);
  private readonly sharedGraphicalTakeoffApi = inject(SharedGraphicalTakeoffApi);
  private readonly textSearchApiService = inject(TextSearchApiService);
  private readonly splitWindowDrawingFacade = inject(SplitWindowDrawingFacade);
  private readonly takeoffAutomaticFittingService = inject(TakeoffAutomaticFittingService);
  private readonly authenticateApi = inject(AuthenticateApi);
  private readonly takeoffOrchestratorApi = inject(TakeoffOrchestratorApi);
  private readonly autocountApi = inject(AutocountApi);
  private readonly coreTakeoffApi = inject(CoreTakeoffApi);
  private readonly schedulesApi = inject(SchedulesApi);

  private readonly linkedDesignation = computed(() => {
    const search = this.autocountApi.selectedSearch();
    if (!search?.isAutoScheduleDetection) return undefined;
    const searchName = search.name;
    return this.schedulesApi
      .loadedSchedules()
      .filter((s) => s.listCategories?.includes('Estimating:Designations'))
      .flatMap((s) => s.designations)
      .find((d) => d.key === searchName);
  });

  readonly isDrawingCompareAlignmentInProgress = this.drawingCompareApi.isAlignmentInProgress;

  isPrimaryDrawingDisabled = false;

  private selectedEstimateId: string;
  private userId: string;
  private transactionId: string = Guid.create().toString();

  constructor() {
    effect(() => {
      const linkedDesignation = this.linkedDesignation();
      if (linkedDesignation) {
        untracked(() => {
          this.autocountApi.registerReviewPanelTemplate({
            templateRef: this.reviewPanelTemplate,
            onDrawAndClose: (resultsToDraw) => this.designationPanel?.onDrawAndClose(resultsToDraw),
            onDrawAndContinue: (resultsToDraw) => this.designationPanel?.onDrawAndContinue(resultsToDraw),
          });
        });
      } else {
        untracked(() => this.autocountApi.clearReviewPanelTemplate());
      }
    });

    this.splitWindowDrawingFacade.setIsWindowDrawingDetached();

    this.splitWindowDrawingFacade.isWindowDrawingDetached$
      .pipe(takeUntilDestroyed())
      .subscribe((isPrimaryDrawingDetached) => {
        if (!isPrimaryDrawingDetached) {
          this.syncSearchTextStateToMainWindow();
          window.self.close();
          this.focusMainApplicationWindow();
        }
      });

    if (window['stateOptions'] && window['stateOptions'].selectedDrawingId) {
      this.drawingsApi.selectDrawing(window['stateOptions'].selectedDrawingId);
    }

    const isSearchTextVisible = window['stateOptions']?.isSearchTextVisible;
    if (
      typeof isSearchTextVisible === 'boolean' &&
      this.textSearchApiService.isSearchTextVisible() !== isSearchTextVisible
    ) {
      this.textSearchApiService.toggleSearchText();
    }

    this.prepareAnnotationLink();
    this.setRunOnTakeoffStarted();
    this.createRunOnTakeoffStartedForDesignation();
    this.resetRunOnTakeoffFinished();
    this.resetRunOnTakeoffQuantityCleared();
    this.handleCancelRunSuccess();

    this.splitWindowDrawingFacade.linkLineItemAnnotationCompleted$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.sharedGraphicalTakeoffApi.clearTakeoffInProgress();
      this.isSpinnerVisible = false;
    });

    this.splitWindowDrawingFacade.linkLineItemAnnotationFailed$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.isSpinnerVisible = false;
    });

    this.drawingsApi.selectedDrawing$
      .pipe(takeUntilDestroyed(), withLatestFrom(this.sharedGraphicalTakeoffApi.multiPageRunInfo$))
      .subscribe(([selectedDrawing, multiPageRunInfo]) => {
        this.activeDrawing = selectedDrawing;
        if (multiPageRunInfo == null) {
          this.splitWindowDrawingFacade.cancelTakeoff();
          this.splitWindowDrawingFacade.cancelLinkAnnotation();
        }
        this.splitWindowDrawingFacade.selectDrawing(selectedDrawing?.id);
      });

    this.splitWindowDrawingFacade.deleteTakeoffFailed$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.isSpinnerVisible = false;
    });

    this.splitWindowDrawingFacade.deleteTakeoffCompleted$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.isSpinnerVisible = false;
    });

    this.splitWindowDrawingFacade.broadcastedSelectAnnotationByEstimateLineItemId$
      .pipe(takeUntilDestroyed())
      .subscribe((action) => {
        this.selectedEstimateLineItemId$.next(action.payload.selectedLineItemId);
      });

    effect(() => {
      const qty = this.sharedGraphicalTakeoffApi.takeoffInProgressQty();
      this.splitWindowDrawingFacade.setTakeoffInProgressQty(qty);
    });

    this.splitWindowDrawingFacade.broadcastedSetIsWindowDrawingDisabled$
      .pipe(takeUntilDestroyed())
      .subscribe((action) => {
        this.isPrimaryDrawingDisabled = action.isWindowDrawingDisabled;
      });

    this.annotationsApi.linkedAnnotationGroupsDeletionRequiresHandling$
      .pipe(takeUntilDestroyed())
      .subscribe((groupToDelete) => {
        const deleteDialog = this.mepDialogService.deleteConfirmation();
        deleteDialog.afterClosed$.subscribe((deleteConfirmed) => {
          if (deleteConfirmed) {
            this.deleteLinkedAnnotationGroup(groupToDelete);
          }
        });
      });

    this.annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$
      .pipe(takeUntilDestroyed())
      .subscribe((data) => {
        const takeoffInProgress = this.sharedGraphicalTakeoffApi.takeoffInProgress();
        if (takeoffInProgress) {
          this.saveTakeoffInProgress(takeoffInProgress, data);
        } else {
          this.saveAnnotationGroups(data);
        }
      });

    this.splitWindowDrawingFacade.broadcastCommitGraphicalTakeoff$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.sharedGraphicalTakeoffApi.commitTakeoff();
    });
  }

  ngOnInit(): void {
    combineLatest([this.estimatesApi.selectedEstimateId$, this.authenticateApi.userId$])
      .pipe(take(1))
      .subscribe(([selectedEstimateId, userId]) => {
        this.selectedEstimateId = selectedEstimateId;
        this.userId = userId;
        this.takeoffOrchestratorApi.createTakeoffHubConnection(selectedEstimateId, userId, this.transactionId);
      });
  }

  private handleCancelRunSuccess() {
    this.sharedGraphicalTakeoffApi.cancelRunSuccess$.pipe(takeUntilDestroyed()).subscribe((data) => {
      // Checking for if the user has:
      // A. clicked either Cancel from the canvas context menu or Undo on the last count/length segment of an active run
      // B. pressed the cancel shortcut key during an active run
      // NOTE: pressing the cancel shortcut key when a run has not yet been drawn has the same callback args as re-initializing the run and cannot be handled
      const runCancelledWithContextMenuUndoCancel = data.isExternal === false;
      const inProgressRunCancelledWithEscapeKey = data.isExternal === undefined && !!data.groupId;
      if (runCancelledWithContextMenuUndoCancel || inProgressRunCancelledWithEscapeKey) {
        this.splitWindowDrawingFacade.cancelTakeoff();
        this.splitWindowDrawingFacade.cancelLinkAnnotation();
      }
    });
  }

  private saveAnnotationGroups(allData: AnnotationGroupPersistenceData) {
    const updateTakeoffSagaRequest = this.annotationPersistencePreparationService.prepareAnnotationGroupsForPersistence(
      allData,
      this.estimatesApi.selectedEstimateId()
    );
    this.splitWindowDrawingFacade.updateTakeoff(updateTakeoffSagaRequest);
  }

  private deleteLinkedAnnotationGroup(annotationGroup: TakeoffAnnotationGroup) {
    this.splitWindowDrawingFacade.startDeleteTakeoff(
      [annotationGroup.estimateLineItemId],
      [annotationGroup.id],
      annotationGroup.estimateId
    );
    this.isSpinnerVisible = true;
  }

  onActivateDrawingCompareMode(): void {
    this.isSpinnerVisible = true;
    this.splitWindowDrawingFacade.toggleTakeoff(true);
  }

  onDeactivateDrawingCompareMode(): void {
    this.isSpinnerVisible = false;
    this.splitWindowDrawingFacade.toggleTakeoff(false);
  }

  onToggleSpinner(value: boolean) {
    this.isSpinnerVisible = value;
  }

  private prepareAnnotationLink() {
    this.splitWindowDrawingFacade.selectedLineItemToBeLinked$
      .pipe(
        takeUntilDestroyed(),
        filter((selectedLineItemToBeLinked) => !!selectedLineItemToBeLinked)
      )
      .subscribe((selectedLineItemToBeLinked) => {
        this.selectedLineItemId = selectedLineItemToBeLinked.payload.selectedLineItemId;
        this.selectedLineItemDescription = selectedLineItemToBeLinked.payload.itemDescription;

        const annotationGroupType = this.getTakeoffAnnotationGroupType(selectedLineItemToBeLinked.payload.lineItemType);

        this.sharedGraphicalTakeoffApi.startTakeoff({
          takeoffId: this.selectedLineItemId,
          itemDescription: this.selectedLineItemDescription,
          annotationGroupType,
          isLinkToEstimatingStep: true,
          presentation: 'primary',
        });
      });
  }

  private setRunOnTakeoffStarted() {
    this.splitWindowDrawingFacade.activeTakeoff$
      .pipe(
        takeUntilDestroyed(),
        filter((activeTakeoff) => !!activeTakeoff && activeTakeoff?.mode === TakeoffMode.Add)
      )
      .subscribe((activeTakeoff) => {
        this.estimateLineItemId = activeTakeoff.estimateLineItemId;
        this.setTakeoffTool(activeTakeoff.measureType, activeTakeoff.itemDescription);

        this.takeoffAutomaticFittingService.initFittingsGeneration(
          activeTakeoff.measureType,
          activeTakeoff.isAssembly === true
        );
      });
  }

  private createRunOnTakeoffStartedForDesignation() {
    this.coreTakeoffApi.takeoffStarted$
      .pipe(
        takeUntilDestroyed(),
        filter((takeoff) => takeoff.mode === TakeoffMode.Add && !!this.linkedDesignation())
      )
      .subscribe((takeoff) => {
        this.setTakeoffTool(takeoff.measureType, takeoff.description);
      });
  }

  private resetRunOnTakeoffFinished() {
    this.splitWindowDrawingFacade.finishTakeoffFromSplitTakeoff$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.sharedGraphicalTakeoffApi.cancelRun(true);
      this.takeoffAutomaticFittingService.finalizeFittingGeneration();
    });
  }

  private resetRunOnTakeoffQuantityCleared() {
    this.splitWindowDrawingFacade.takeoffQuantityCleared$
      .pipe(takeUntilDestroyed(), withLatestFrom(this.splitWindowDrawingFacade.activeTakeoff$))
      .subscribe(([_, takeoff]) => {
        this.setTakeoffTool(takeoff.measureType, takeoff.itemDescription);
        this.takeoffAutomaticFittingService.clearSolutions();
      });
  }

  @HostListener('window:beforeunload')
  beforeUnloadHandler() {
    this.syncSearchTextStateToMainWindow();
    this.splitWindowDrawingFacade.combineWindowDrawing();
    this.focusMainApplicationWindow();
  }

  private syncSearchTextStateToMainWindow(): void {
    const mainWindow = window.open('', PRIMARY_APPLICATION_WINDOW_NAME);
    if (mainWindow) {
      mainWindow['returnStateOptions'] = { isSearchTextVisible: false };
    }
  }

  private focusMainApplicationWindow() {
    window.open('', PRIMARY_APPLICATION_WINDOW_NAME).focus();
  }

  saveTakeoffInProgress(takeoffInProgress: TakeoffInProgress, data: AnnotationGroupPersistenceData) {
    if (takeoffInProgress.takeoffId === this.selectedLineItemId) {
      // using first group: even if the measurement is multi-page, linking is initiated from a single group
      this.linkAnnotationGroupToSelectedLineItem(data.groupsToSave, takeoffInProgress.isLinkToEstimatingStep);
    } else {
      this.splitWindowDrawingFacade.commitTakeoff(data.groupsToSave as TakeoffAnnotationGroup[]);
    }
  }

  private linkAnnotationGroupToSelectedLineItem(annotationGroups: AnnotationGroup[], isLinkToEstimatingStep: boolean) {
    this.isSpinnerVisible = true;

    // the last annotations group has updated information on annotations for multi-drawing link
    // so we calculate correctly quantities (using allCounts from multiDrawingLink)
    const annotationGroup = annotationGroups[annotationGroups.length - 1];

    const drawingId =
      'multiPageId' in annotationGroup && annotationGroup.multiPageId
        ? annotationGroup.annotations.find((annotation): annotation is AnnotationWith<'multiDrawingLink'> => {
            return Boolean('multiDrawingLink' in annotation && annotation.multiDrawingLink);
          }).multiDrawingLink.allCounts[0].revisionId
        : annotationGroup.drawingId;

    const groupQuantities = this.annotationQuantityProcessor.getMeasurementQuantities(annotationGroup);

    this.splitWindowDrawingFacade.linkLineItemAnnotation({
      estimateLineItemId: this.selectedLineItemId,
      measurementId: ('multiPageId' in annotationGroup && annotationGroup.multiPageId) || annotationGroup.id,
      estimateId: annotationGroup.estimateId,
      count: groupQuantities.countedCount,
      length: groupQuantities.countedLength,
      itemDescription: this.selectedLineItemDescription,
      annotationSourceName: ('sourceName' in annotationGroup && annotationGroup.sourceName) || undefined,
      drawingId: drawingId,
      annotationGroupsToSave: isLinkToEstimatingStep ? null : annotationGroups,
    });
  }

  private setTakeoffTool(measureType: ItemMeasureType, itemDescription: string) {
    if (!this.activeDrawing.isDigitalDrawing) {
      return;
    }

    const annotationGroupType = this.getTakeoffAnnotationGroupType(measureType);
    this.sharedGraphicalTakeoffApi.startTakeoff({
      takeoffId: this.estimateLineItemId,
      itemDescription,
      annotationGroupType,
      isLinkToEstimatingStep: false,
      presentation: this.linkedDesignation() ? 'none' : 'secondary',
    });
  }

  private getTakeoffAnnotationGroupType(measureType: ItemMeasureType | AnnotationGroupType) {
    const takeoffTool =
      measureType === ItemMeasureType.Length || measureType === AnnotationGroupType.lengthTakeoff
        ? AnnotationGroupType.lengthTakeoff
        : AnnotationGroupType.manualCountTakeoff;

    return takeoffTool;
  }

  ngAfterViewInit() {
    //After the view is initialized we broadcast true to stop the spinner in the primary application
    this.splitWindowDrawingFacade.setIsWindowDrawingLoaded(true);
  }

  ngOnDestroy(): void {
    this.autocountApi.clearReviewPanelTemplate();
    this.takeoffOrchestratorApi.disconnectTakeoffHub(this.selectedEstimateId, this.userId, this.transactionId);
    this.splitWindowDrawingFacade.combineWindowDrawing();
  }
}
