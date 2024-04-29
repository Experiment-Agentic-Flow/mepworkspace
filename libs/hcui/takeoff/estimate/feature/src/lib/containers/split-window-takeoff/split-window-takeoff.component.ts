import { Component, DestroyRef, OnDestroy, OnInit, ViewChild, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { TakeoffBottomPanelType } from '@hcworkspace/takeoff/estimate/model';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { BehaviorSubject, Observable, Subject, combineLatest, filter, map, take, takeUntil, withLatestFrom } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { TakeoffBottomPanelComponent } from '../../components/takeoff-bottom-panel/takeoff-bottom-panel.component';
import { TakeoffMode } from '@hcworkspace/hcui/takeoff/core/model';


@Component({
  selector: 'mep-split-window-takeoff',
  templateUrl: './split-window-takeoff.component.html',
  styleUrls: ['./split-window-takeoff.component.scss'],
})
export class SplitWindowTakeoffComponent implements OnInit, OnDestroy {
  @ViewChild(TakeoffBottomPanelComponent) takeoffBottomPanel: TakeoffBottomPanelComponent;

  private readonly destroy: DestroyRef = inject(DestroyRef);

  activeBottomPanel: TakeoffBottomPanelType;
  showHvacTakeoff$: Observable<boolean>;
  showAssembliesTakeoff$: Observable<boolean>;
  showEstimateAssembliesTakeoff$: Observable<boolean>;
  isSaveEditedAssembliesEnabled: boolean;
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
    private coreTakeoffFacade: CoreTakeoffFacade,
  ) {
    this.activeBottomPanel = TakeoffBottomPanelType.AuditTrail;
  }

  ngOnInit(): void {
    this.showHvacTakeoff$ = combineLatest([
      this.stateService.hvacIndustryEnabled$,
      this.stateService.selectedEstimate$,
    ]).pipe(
      filter(([hvacIndustryEnabled, selectedEstimate]) => Boolean(selectedEstimate)),
      takeUntilDestroyed(this.destroy),
      map(([hvacIndustryEnabled, selectedEstimate]) => {
        return hvacIndustryEnabled && selectedEstimate.industry === DiscriminatorIndustry.HVAC;
      })
    );

    this.showAssembliesTakeoff$ = combineLatest([
      this.stateService.isAssembliesTakeoffEnabled$,
      this.stateService.selectedEstimate$,
    ]).pipe(
      filter(([isAssembliesTakeoffEnabled, selectedEstimate]) => Boolean(selectedEstimate)),
      takeUntilDestroyed(this.destroy),
      map(([isAssembliesTakeoffEnabled, selectedEstimate]) => {
        return isAssembliesTakeoffEnabled && selectedEstimate.industry !== DiscriminatorIndustry.HVAC;
      })
    );

    this.showEstimateAssembliesTakeoff$ = combineLatest([
      this.stateService.isAssembliesTakeoffEnabled$,
      this.stateService.selectedEstimate$,
      this.stateService.featureSaveEditedAssembly$,
    ]).pipe(
      filter(([_, selectedEstimate, featureSaveEditedAssembly]) => Boolean(selectedEstimate)),
      takeUntilDestroyed(this.destroy),
      map(([isAssembliesTakeoffEnabled, selectedEstimate, featureSaveEditedAssembly]) => {
        return isAssembliesTakeoffEnabled && featureSaveEditedAssembly;
      })
    );

    this.stateService.featureSaveEditedAssembly$.pipe(take(1)).subscribe((feature) => this.isSaveEditedAssembliesEnabled = feature);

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

    this.estimateTakeoffFacade.toggleTakeoff$.pipe(takeUntilDestroyed(this.destroy))
      .subscribe((toggleTakeoff) => {
        this.isTakeoffToolbarDisabled$.next(toggleTakeoff.toggleTakeoff);
        this.isTakeoffBottomPanelDisabled$.next(toggleTakeoff.toggleTakeoff);
      });

    this.coreTakeoffFacade.takeoffStarted$
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe((takeoff) => {
        let isPrimaryDrawingDisabled = takeoff.mode === TakeoffMode.Edit || takeoff.isLinked;
        this.estimateTakeoffFacade.setIsPrimaryDrawingDisabled(isPrimaryDrawingDisabled);
        this.isTakeoffToolbarDisabled$.next(isPrimaryDrawingDisabled);
      });

    this.coreTakeoffFacade.takeoffFinished$.pipe(takeUntilDestroyed(this.destroy)).subscribe((takeoff) => {
      //On takeoff finished reenable primary drawing and toolbar
      this.estimateTakeoffFacade.setIsPrimaryDrawingDisabled(false);
      this.isTakeoffToolbarDisabled$.next(false);
    });

    this.coreTakeoffFacade.takeoffError$.pipe(takeUntilDestroyed(this.destroy)).subscribe((takeoff) => {
      //On takeoff error reenable primary drawing nad toolbar
      this.estimateTakeoffFacade.setIsPrimaryDrawingDisabled(false);
      this.isTakeoffToolbarDisabled$.next(false);
    });

    this.estimateTakeoffFacade.broadcastedSetIsPrimaryDrawingLoaded$
      .pipe(take(1))
      .subscribe((action) => {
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
      .subscribe(([isPrimaryDrawingDetached, _]) => {
        this.router.navigate(['graphical-takeoff']);
      });
  }

  onTakeOffToolbarSearch() {
    this.setActiveBottomPanel(TakeoffBottomPanelType.Library);
  }

  onTakeOffToolbarFavoritesTakeoff() {
    this.setActiveBottomPanel(TakeoffBottomPanelType.Favorites);
  }

  onTakeOffToolbarAddCustomItem() {
    this.setActiveBottomPanel(TakeoffBottomPanelType.CustomItem);
  }

  onTakeOffToolbarAuditTrail() {
    this.setActiveBottomPanel(TakeoffBottomPanelType.AuditTrail);
  }

  onTakeoffToolbarHvacTakeoff() {
    this.setActiveBottomPanel(TakeoffBottomPanelType.HVAC);
  }

  onTakeoffToolbarAssembliesTakeoff() {
    this.setActiveBottomPanel(TakeoffBottomPanelType.Assemblies);
  }

  onTakeoffToolbarEstimateAssembliesTakeoff() {
    this.setActiveBottomPanel(TakeoffBottomPanelType.EstimateAssemblies);
  }

  setActiveBottomPanel(panel: TakeoffBottomPanelType) {
    this.activeBottomPanel = panel;
  }

  onSelectItemIdFromAuditTrail(selectedLineItemId: string) {
    this.estimateTakeoffFacade.selectAnnotationByEstimateLineItemId(selectedLineItemId);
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
    this.stateService.disconnectTakeoffHub(this.selectedEstimateId, this.userId);
    this.unsubscribe$.next(); //should be before combinePrimaryDrawing to avoid isPrimaryDrawingDetached$ to emit and navigate again to graphical-takeoff
    this.stateService.combinePrimaryDrawing();
  }
}
