import { Component, DestroyRef, OnInit, ViewChild, inject } from '@angular/core';
import { Observable, combineLatest, filter, map, take, takeUntil, withLatestFrom } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EstimateLineItem, TakeoffBottomPanelType } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffBottomPanelComponent } from '../../components/takeoff-bottom-panel/takeoff-bottom-panel.component';
import { Router } from '@angular/router';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';

@Component({
  selector: 'mep-split-window-takeoff',
  templateUrl: './split-window-takeoff.component.html',
  styleUrls: ['./split-window-takeoff.component.scss'],
})
export class SplitWindowTakeoffComponent implements OnInit {
  @ViewChild(TakeoffBottomPanelComponent) takeoffBottomPanel: TakeoffBottomPanelComponent;

  private readonly destroy: DestroyRef = inject(DestroyRef);

  activeBottomPanel: TakeoffBottomPanelType;
  showHvacTakeoff$: Observable<boolean>;
  showAssembliesTakeoff$: Observable<boolean>;
  showEstimateAssembliesTakeoff$: Observable<boolean>;

  private selectedEstimateId: string;
  private userId: string;

  constructor(
    private stateService: StateService,
    private router: Router,
    private estimateTakeoffFacade: EstimateTakeoffFacade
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
  }

  private combinePrimaryDrawingWindow() {
    this.stateService.isPrimaryDrawingDetached$
      .pipe(
        takeUntilDestroyed(this.destroy),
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

  onLinkChange(linkSnackBarDetails: {
    isOpen: boolean;
    lineItem: EstimateLineItem;
    isAnnotationDetailsPanelVisible: boolean;
    lineItemType: AnnotationGroupType;
  }) {
    if (!linkSnackBarDetails.isOpen) {
      return;
    }
    this.stateService.showLinkLineItemSnackbar(
      linkSnackBarDetails.lineItem.id,
      linkSnackBarDetails.lineItem.itemDescription,
      linkSnackBarDetails.lineItemType
    );
  }

  onSelectItemIdFromAuditTrail(selectedLineItemId: string) {
    this.estimateTakeoffFacade.selectAnnotationByEstimateLineItemId(selectedLineItemId);
  }
  
  private updateTakeoffCountOnAnnotationDrawn() {
    this.stateService.currentAnnotationLinkedQty$.pipe(takeUntilDestroyed(this.destroy),).subscribe((qty) => {
      this.stateService.updateTakeoffCount(qty?.countedCount || null);
    });
  }

  private updateTakeoffLengthOnAnnotationDrawn() {
    this.stateService.currentAnnotationLinkedQty$.pipe(takeUntilDestroyed(this.destroy),).subscribe((qty) => {
      this.stateService.updateTakeoffLength(qty?.countedLength || null);
    });
  }

  ngOnDestroy(): void {
    this.stateService.disconnectTakeoffHub(this.selectedEstimateId, this.userId);
  }
}
