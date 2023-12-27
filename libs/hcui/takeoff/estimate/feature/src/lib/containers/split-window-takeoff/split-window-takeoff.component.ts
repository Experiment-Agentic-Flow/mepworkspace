import { Component, DestroyRef, OnInit, ViewChild, inject } from '@angular/core';
import { TakeoffBottomPanelType } from 'libs/hcui/takeoff/estimate/model/src/lib/models/takeoff-bottom-panel-type.model';
import { Observable, combineLatest, filter, map, take } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { DiscriminatorIndustry, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { TakeoffBottomPanelComponent } from '../../components/takeoff-bottom-panel/takeoff-bottom-panel.component';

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

  private isAutomaticFittings: boolean;  
  private selectedEstimateId: string;
  private userId: string;

  constructor(private stateService: StateService, private coreTakeoffFacade: CoreTakeoffFacade) {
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

    //TODO: check the automatic fitting implementation
    this.stateService.isAutomaticFittingsEnabled$.pipe(take(1)).subscribe((featureAutomaticFittings) => {
      this.isAutomaticFittings = featureAutomaticFittings;
    });

    this.createRunOnTakeoffStarted();

    combineLatest([this.stateService.updateScaleSuccess$])
    .pipe(
      filter(
        (updateScaleSuccess) =>
          (updateScaleSuccess) &&
          this.activeBottomPanel === TakeoffBottomPanelType.AuditTrail
      ),
      takeUntilDestroyed(this.destroy),
    )
    .subscribe(() => {
      this.takeoffBottomPanel?.auditTrail.refreshAuditTrail();
    });


    // combineLatest([this.stateService.selectedEstimateId$, this.stateService.userId$])
    //   .pipe(take(1))
    //   .subscribe(([selectedEstimateId, userId]) => {
    //     this.selectedEstimateId = selectedEstimateId;
    //     this.userId = userId;
    //     this.stateService.createTakeoffHubConnection(selectedEstimateId, userId);
    //   });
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
  }) {
    // const lineItemType = this.getLineItemType(linkSnackBarDetails.lineItem);
    // const takeoffTool =
    //   lineItemType === AnnotationGroupType.lengthTakeoff
    //     ? this.toolsProvider.lengthTakeoffAnnotation
    //     : this.toolsProvider.manualCountTakeoffAnnotation;
    //     this.graphicalTakeoffFacade.showDrawingSnackbarInPrimaryDrawingWindow(
    //       linkSnackBarDetails.lineItem.id,
    //       linkSnackBarDetails.lineItem.itemDescription,
    //           takeoffTool
    //         );
  }

  private createRunOnTakeoffStarted() {
    this.coreTakeoffFacade.takeoffStarted$.pipe(takeUntilDestroyed(this.destroy)).subscribe((takeoff) => {
      if (this.isAutomaticFittings) {
        //   this.isAssemblyItemTakeoff =
        //     takeoff.catalog === Catalog.Assemblies || takeoff.catalog === Catalog.AssemblyLibrary;
        //   this.shouldGenerateFittings$.next(
        //     takeoff.measureType === ItemMeasureType.Length && !this.isAssemblyItemTakeoff
        //   );
      }
    });
  }

  ngOnDestroy(): void {
    //this.stateService.disconnectTakeoffHub(this.selectedEstimateId, this.userId);    
  }

}
