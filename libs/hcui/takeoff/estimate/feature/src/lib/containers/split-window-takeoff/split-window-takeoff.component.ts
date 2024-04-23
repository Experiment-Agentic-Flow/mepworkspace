import { Component, DestroyRef, OnDestroy, OnInit, ViewChild, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { CoreTakeoffFacade, TakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { TakeoffBottomPanelType } from '@hcworkspace/takeoff/estimate/model';
import { BehaviorSubject, Subject, combineLatest, filter, take, takeUntil, withLatestFrom } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { TakeoffBottomPanelComponent } from '../../components/takeoff-bottom-panel/takeoff-bottom-panel.component';

@Component({
  selector: 'mep-split-window-takeoff',
  templateUrl: './split-window-takeoff.component.html',
  styleUrls: ['./split-window-takeoff.component.scss'],
  providers: [TakeoffPanelFacade],
})
export class SplitWindowTakeoffComponent implements OnInit, OnDestroy {
  @ViewChild(TakeoffBottomPanelComponent) takeoffBottomPanel: TakeoffBottomPanelComponent;

  private readonly destroy: DestroyRef = inject(DestroyRef);

  activeBottomPanel: TakeoffBottomPanelType;
  isPrimaryDrawingLoaded = false;

  private selectedEstimateId: string;
  private userId: string;
  private unsubscribe$ = new Subject<void>();
  isTakeoffToolbarDisabled$ = new BehaviorSubject(false);
  isTakeoffBottomPanelDisabled$ = new BehaviorSubject(false);

  constructor(
    private stateService: StateService,
    private router: Router,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private coreTakeofFacade: CoreTakeoffFacade,
    private takeoffPanelFacade: TakeoffPanelFacade
  ) {
    this.activeBottomPanel = TakeoffBottomPanelType.AuditTrail;
  }

  ngOnInit(): void {
    combineLatest([this.stateService.selectedEstimateId$, this.stateService.userId$])
      .pipe(take(1))
      .subscribe(([selectedEstimateId, userId]) => {
        this.selectedEstimateId = selectedEstimateId;
        this.userId = userId;
        this.stateService.createTakeoffHubConnection(selectedEstimateId, userId);
      });

    this.combinePrimaryDrawingWindow();

    this.updateTakeoffCountOnAnnotationDrawn();
    this.updateTakeoffLengthOnAnnotationDrawn();

    this.estimateTakeoffFacade.linkAnnotation$.pipe(takeUntilDestroyed(this.destroy)).subscribe(() => {
      this.isTakeoffToolbarDisabled$.next(true);
      this.isTakeoffBottomPanelDisabled$.next(true);
    });

    this.estimateTakeoffFacade.toggleTakeoff$.pipe(takeUntilDestroyed(this.destroy)).subscribe((toggleTakeoff) => {
      this.isTakeoffToolbarDisabled$.next(toggleTakeoff.toggleTakeoff);
      this.isTakeoffBottomPanelDisabled$.next(toggleTakeoff.toggleTakeoff);
    });

    combineLatest([
      this.takeoffPanelFacade.isTakeoffPanelOpenForEdit$,
      this.takeoffPanelFacade.isTakeoffPanelOpenForLinking$,
    ])
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe(([isTakeoffPanelOpenForEdit, isTakeoffPanelOpenForLinking]) => {
        let isPrimaryDrawingDisabled = isTakeoffPanelOpenForEdit || isTakeoffPanelOpenForLinking;
        this.estimateTakeoffFacade.setIsPrimaryDrawingDisabled(isPrimaryDrawingDisabled);
        this.isTakeoffToolbarDisabled$.next(isPrimaryDrawingDisabled);
      });

    this.estimateTakeoffFacade.broadcastedSetIsPrimaryDrawingLoaded$.pipe(take(1)).subscribe((action) => {
      this.isPrimaryDrawingLoaded = action.payload.isPrimaryDrawingLoaded;
    });
  }

  private combinePrimaryDrawingWindow() {
    this.stateService.isPrimaryDrawingDetached$
      .pipe(
        takeUntil(this.unsubscribe$),
        withLatestFrom(this.stateService.isPrimaryDrawingDetachable$),
        filter(
          ([isPrimaryDrawingDetached, isPrimaryDrawingDetachable]) =>
            !isPrimaryDrawingDetached && isPrimaryDrawingDetachable
        )
      )
      .subscribe(([_, __]) => {
        this.router.navigate(['graphical-takeoff']);
      });
  }

  onTakeoffToolbarMenuClicked(panelType: TakeoffBottomPanelType) {
    this.activeBottomPanel = panelType;
  }

  onSelectItemIdFromAuditTrail(selectedLineItemId: string) {
    this.estimateTakeoffFacade.selectAnnotationByEstimateLineItemId(selectedLineItemId);
  }

  private updateTakeoffCountOnAnnotationDrawn() {
    this.stateService.currentAnnotationLinkedQty$.pipe(takeUntilDestroyed(this.destroy)).subscribe((qty) => {
      this.coreTakeofFacade.updateTakeoffCount(qty?.countedCount || null);
    });
  }

  private updateTakeoffLengthOnAnnotationDrawn() {
    this.stateService.currentAnnotationLinkedQty$.pipe(takeUntilDestroyed(this.destroy)).subscribe((qty) => {
      this.coreTakeofFacade.updateTakeoffLength(qty?.countedLength || null);
    });
  }

  ngOnDestroy(): void {
    this.stateService.disconnectTakeoffHub(this.selectedEstimateId, this.userId);
    this.unsubscribe$.next(); //should be before combinePrimaryDrawing to avoid isPrimaryDrawingDetached$ to emit and navigate again to graphical-takeoff
    this.stateService.combinePrimaryDrawing();
  }
}
