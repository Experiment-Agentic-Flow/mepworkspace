import { Component, DestroyRef, OnDestroy, OnInit, inject, Signal, computed } from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { TakeoffMode } from '@hcworkspace/hcui/takeoff/core/model';
import { TakeoffBottomPanelType } from '@hcworkspace/takeoff/estimate/model';
import {
  BehaviorSubject,
  Observable,
  Subject,
  combineLatest,
  distinctUntilChanged,
  filter,
  map,
  merge,
  take,
  takeUntil,
  withLatestFrom,
} from 'rxjs';
import { PrimaryDrawingStateService } from '../../application-services/primary-drawing-state.service';
import { SplitWindowDrawingFacade } from '@hcworkspace/hcui/takeoff/split-window/data-access';
import { EstimateTakeoffApi } from '@hcworkspace/takeoff/estimate/api';
import { TakeoffOrchestratorApi } from '@hcworkspace/takeoff/orchestrator/api';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { Guid } from 'guid-typescript';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { TakeoffToolbarItemsService } from '@hcworkspace/takeoff/estimate/feature';

@Component({
  selector: 'mep-split-window-takeoff',
  templateUrl: './split-window-takeoff.component.html',
  styleUrls: ['./split-window-takeoff.component.scss'],
  standalone: false,
})
export class SplitWindowTakeoffComponent implements OnInit, OnDestroy {
  private readonly destroy: DestroyRef = inject(DestroyRef);
  private readonly splitWindowDrawingFacade = inject(SplitWindowDrawingFacade);
  public readonly stateService = inject(PrimaryDrawingStateService);
  private readonly router = inject(Router);
  public readonly coreTakeoffFacade = inject(CoreTakeoffFacade);
  private readonly estimateTakeoffApi = inject(EstimateTakeoffApi);
  private readonly featureFlagsApi = inject(FeatureFlagsApi);
  private readonly authenticateApi = inject(AuthenticateApi);
  private readonly takeoffOrchestratorApi = inject(TakeoffOrchestratorApi);
  private takeoffToolbarItemsService = inject(TakeoffToolbarItemsService);

  readonly showHvacTakeoff = this.takeoffToolbarItemsService.showHvacTakeoff();
  readonly showAssembliesTakeoff = this.takeoffToolbarItemsService.showAssembliesTakeoff();
  readonly showEstimateAssembliesTakeoff = this.takeoffToolbarItemsService.showEstimateAssembliesTakeoff();
  readonly showRecommendedTakeoff = this.takeoffToolbarItemsService.showRecommendedTakeoff();
  readonly designationsEnabled = this.takeoffToolbarItemsService.designationsEnabled();


  activeBottomPanel: TakeoffBottomPanelType;
  isPrimaryDrawingLoaded = false;
  private selectedEstimateId: string;
  private userId: string;
  private unsubscribe$ = new Subject<void>();
  private transactionId: string = Guid.create().toString();
  isTakeoffToolbarDisabled$ = new BehaviorSubject(false);
  isTakeoffBottomPanelDisabled$ = new BehaviorSubject(false);

  isSpinnerVisible = toSignal(
    merge(
      this.splitWindowDrawingFacade.broadcastedSetIsWindowDrawingLoaded$.pipe(
        map((action) => !action.isWindowDrawingLoaded)
      ),
      this.takeoffOrchestratorApi.isChangeScaleInProgress$
    ).pipe(distinctUntilChanged()),
    { initialValue: true }
  );

  private readonly isSplitAuditTrailEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    'TruEst_DEV_ImproveAuditTrailVisibility'
  );

  // Always in separate windows mode in this component
  private separateWindowsMode = toSignal(new BehaviorSubject<boolean>(true).asObservable(), { initialValue: true });

  private readonly shouldUseSplitAuditTrailLayout = computed(
    () => this.separateWindowsMode() && this.isSplitAuditTrailEnabled()
  );
  isSplitAuditTrailMode$: Observable<boolean> = toObservable(this.shouldUseSplitAuditTrailLayout);

  constructor() {
    this.activeBottomPanel = TakeoffBottomPanelType.AuditTrail;
  }

  ngOnInit(): void {
    combineLatest([this.stateService.selectedEstimateId$, this.authenticateApi.userId$])
      .pipe(take(1))
      .subscribe(([selectedEstimateId, userId]) => {
        this.selectedEstimateId = selectedEstimateId;
        this.userId = userId;
        this.takeoffOrchestratorApi.createTakeoffHubConnection(selectedEstimateId, userId, this.transactionId);
      });

    this.combinePrimaryDrawingWindow();

    this.updateTakeoffCountOnAnnotationDrawn();
    this.updateTakeoffLengthOnAnnotationDrawn();

    this.estimateTakeoffApi.linkAnnotation$.pipe(takeUntilDestroyed(this.destroy)).subscribe(() => {
      this.isTakeoffToolbarDisabled$.next(true);
      this.isTakeoffBottomPanelDisabled$.next(true);
    });

    this.estimateTakeoffApi.toggleTakeoff$.pipe(takeUntilDestroyed(this.destroy)).subscribe((toggleTakeoff) => {
      this.isTakeoffToolbarDisabled$.next(toggleTakeoff.toggleTakeoff);
      this.isTakeoffBottomPanelDisabled$.next(toggleTakeoff.toggleTakeoff);
    });

    this.coreTakeoffFacade.takeoffStarted$.pipe(takeUntilDestroyed(this.destroy)).subscribe((takeoff) => {
      let isPrimaryDrawingDisabled = takeoff.mode === TakeoffMode.Edit || takeoff.isLinked;
      this.splitWindowDrawingFacade.setIsWindowDrawingDisabled(isPrimaryDrawingDisabled);
      this.isTakeoffToolbarDisabled$.next(isPrimaryDrawingDisabled);
      this.coreTakeoffFacade.setGraphicalTakeoff(true);
    });

    this.coreTakeoffFacade.takeoffFinished$.pipe(takeUntilDestroyed(this.destroy)).subscribe((takeoff) => {
      //On takeoff finished reenable primary drawing and toolbar
      this.splitWindowDrawingFacade.setIsWindowDrawingDisabled(false);
      this.isTakeoffToolbarDisabled$.next(false);
    });

    this.coreTakeoffFacade.takeoffError$.pipe(takeUntilDestroyed(this.destroy)).subscribe((takeoff) => {
      //On takeoff error reenable primary drawing nad toolbar
      this.splitWindowDrawingFacade.setIsWindowDrawingDisabled(false);
      this.isTakeoffToolbarDisabled$.next(false);
    });

    this.splitWindowDrawingFacade.broadcastedSetIsWindowDrawingLoaded$.pipe(take(1)).subscribe((action) => {
      this.isPrimaryDrawingLoaded = action.isWindowDrawingLoaded;
    });

    this.coreTakeoffFacade.panelCommitted$
      .pipe(takeUntilDestroyed(this.destroy), withLatestFrom(this.coreTakeoffFacade.activeTakeoff$))
      .subscribe(([_, activeTakeoff]) => {
        if (activeTakeoff.isLinked && activeTakeoff.mode === TakeoffMode.Add)
        {
          this.splitWindowDrawingFacade.endRunThroughCanvasManager();
        }
        else
          {
            this.coreTakeoffFacade.commitTakeoff();
          } 
      });
  }

  private combinePrimaryDrawingWindow() {
    this.splitWindowDrawingFacade.isWindowDrawingDetached$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((isPrimaryDrawingDetached) => !isPrimaryDrawingDetached)
      )
      .subscribe((_) => {
        this.router.navigate(['graphical-takeoff']);
      });
  }

  onTakeoffToolbarMenuClicked(panelType: TakeoffBottomPanelType) {
    this.activeBottomPanel = panelType;
  }

  onSelectItemIdFromAuditTrail(selectedLineItemId: string) {
    this.splitWindowDrawingFacade.selectAnnotationByEstimateLineItemId(selectedLineItemId);
  }

  private updateTakeoffCountOnAnnotationDrawn() {
    this.stateService.currentAnnotationLinkedQty$.pipe(takeUntilDestroyed(this.destroy)).subscribe((qty) => {
      this.coreTakeoffFacade.updateTakeoffCount(qty?.countedCount || null);
    });
  }

  private updateTakeoffLengthOnAnnotationDrawn() {
    this.stateService.currentAnnotationLinkedQty$.pipe(takeUntilDestroyed(this.destroy)).subscribe((qty) => {
      this.coreTakeoffFacade.updateTakeoffLength(qty?.countedLength || null);
    });
  }

  ngOnDestroy(): void {
    this.takeoffOrchestratorApi.disconnectTakeoffHub(this.selectedEstimateId, this.userId, this.transactionId);
    this.unsubscribe$.next(); //should be before combineWindowDrawing to avoid isPrimaryDrawingDetached$ to emit and navigate again to graphical-takeoff
    this.splitWindowDrawingFacade.combineWindowDrawing();
  }
}
